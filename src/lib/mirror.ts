/**
 * Mirror Sync — copies prod data room → Source Mirror drive.
 *
 * Rules (from handover doc):
 *  - Prod is NEVER modified. Read only.
 *  - Mirror is a nightly copy. View-only for team, read-only for AI.
 *  - Preserves full folder structure.
 *  - New or updated files are copied; unchanged files are skipped.
 */
import { drive_v3 } from "googleapis";
import { getDriveClient } from "./google";
import { DRIVES } from "./config";

interface SyncResult {
  foldersCreated: number;
  filesCopied: number;
  filesSkipped: number;
  errors: string[];
  startedAt: string;
  finishedAt?: string;
}

/**
 * List items in a folder. Works for both shared drives and regular folders.
 * When driveId is provided, queries that specific shared drive.
 * When driveId is omitted (prod folder case), queries across all drives.
 */

/**
 * Find or create a folder in the mirror drive that matches a prod folder.
 * Returns the mirror folder's ID.
 */
async function ensureMirrorFolder(
  drive: drive_v3.Drive,
  name: string,
  mirrorParentId: string,
  mirrorDriveId: string
): Promise<string> {
  // Check if folder already exists
  const res = await drive.files.list({
    q: `'${mirrorParentId}' in parents and name = '${name.replace(/'/g, "\\'")}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`,
    fields: "files(id, name)",
    supportsAllDrives: true,
    includeItemsFromAllDrives: true,
    driveId: mirrorDriveId,
    corpora: "drive",
  });

  if (res.data.files && res.data.files.length > 0) {
    return res.data.files[0].id!;
  }

  // Create the folder
  const created = await drive.files.create({
    requestBody: {
      name,
      mimeType: "application/vnd.google-apps.folder",
      parents: [mirrorParentId],
    },
    supportsAllDrives: true,
    fields: "id",
  });

  return created.data.id!;
}

/**
 * Check if a file already exists in the mirror folder and is up to date.
 * Returns the mirror file ID if it exists but is outdated, null if up to date,
 * or undefined if it doesn't exist.
 */
async function findMirrorFile(
  drive: drive_v3.Drive,
  name: string,
  mirrorParentId: string,
  mirrorDriveId: string,
  prodModifiedTime: string
): Promise<{ exists: boolean; outdated: boolean; mirrorFileId?: string }> {
  const res = await drive.files.list({
    q: `'${mirrorParentId}' in parents and name = '${name.replace(/'/g, "\\'")}' and mimeType != 'application/vnd.google-apps.folder' and trashed = false`,
    fields: "files(id, name, modifiedTime)",
    supportsAllDrives: true,
    includeItemsFromAllDrives: true,
    driveId: mirrorDriveId,
    corpora: "drive",
  });

  if (!res.data.files || res.data.files.length === 0) {
    return { exists: false, outdated: false };
  }

  const mirrorFile = res.data.files[0];
  const mirrorTime = new Date(mirrorFile.modifiedTime!).getTime();
  const prodTime = new Date(prodModifiedTime).getTime();

  return {
    exists: true,
    outdated: prodTime > mirrorTime,
    mirrorFileId: mirrorFile.id!,
  };
}

/**
 * Run the full mirror sync.
 * Copies the entire prod data room folder structure into the Source Mirror drive.
 */
export async function runMirrorSync(): Promise<SyncResult> {
  const result: SyncResult = {
    foldersCreated: 0,
    filesCopied: 0,
    filesSkipped: 0,
    errors: [],
    startedAt: new Date().toISOString(),
  };

  try {
    const drive = getDriveClient();
    const prodParentId = DRIVES.prod.parentId;
    const mirrorDriveId = DRIVES.mirror.id;

    console.log("[mirror] Starting sync...");
    console.log(`[mirror] Prod parent: ${prodParentId}`);
    console.log(`[mirror] Mirror drive: ${mirrorDriveId}`);

    // Step 1: List all prod room folders (direct children of prod parent)
    // Prod is a regular folder (not a shared drive), so no driveId needed
    const prodRooms = await listDirectChildren(drive, prodParentId);
    console.log(`[mirror] Found ${prodRooms.length} items in prod root`);

    // Step 2: For each room folder, recursively sync
    for (const room of prodRooms) {
      if (room.mimeType === "application/vnd.google-apps.folder") {
        try {
          await syncFolder(
            drive,
            room,
            mirrorDriveId, // mirror parent is drive root
            mirrorDriveId,
            result
          );
        } catch (err: any) {
          const msg = `Error syncing room ${room.name}: ${err.message}`;
          console.error(`[mirror] ${msg}`);
          result.errors.push(msg);
        }
      } else {
        // Top-level file (like an IRL) — copy directly to mirror root
        try {
          await syncFile(drive, room, mirrorDriveId, mirrorDriveId, result);
        } catch (err: any) {
          const msg = `Error copying file ${room.name}: ${err.message}`;
          console.error(`[mirror] ${msg}`);
          result.errors.push(msg);
        }
      }
    }
  } catch (err: any) {
    result.errors.push(`Fatal: ${err.message}`);
    console.error(`[mirror] Fatal error: ${err.message}`);
  }

  result.finishedAt = new Date().toISOString();
  console.log(
    `[mirror] Done. Folders: ${result.foldersCreated}, Files copied: ${result.filesCopied}, Skipped: ${result.filesSkipped}, Errors: ${result.errors.length}`
  );

  return result;
}

/**
 * List direct children of a folder (non-recursive).
 * @param driveId — pass the shared drive ID when querying a shared drive,
 *                   or undefined for regular folders (prod).
 */
async function listDirectChildren(
  drive: drive_v3.Drive,
  parentId: string,
  driveId?: string
): Promise<drive_v3.Schema$File[]> {
  const items: drive_v3.Schema$File[] = [];
  let pageToken: string | undefined;

  do {
    // Build query params — shared drive vs regular folder
    const params: any = {
      q: `'${parentId}' in parents and trashed = false`,
      fields:
        "nextPageToken, files(id, name, mimeType, modifiedTime, parents)",
      pageSize: 100,
      supportsAllDrives: true,
      includeItemsFromAllDrives: true,
      pageToken,
    };

    if (driveId) {
      params.driveId = driveId;
      params.corpora = "drive";
    }

    const res = await drive.files.list(params);
    items.push(...(res.data.files ?? []));
    pageToken = res.data.nextPageToken ?? undefined;
  } while (pageToken);

  return items;
}

/** Recursively sync a prod folder into the mirror. */
async function syncFolder(
  drive: drive_v3.Drive,
  prodFolder: drive_v3.Schema$File,
  mirrorParentId: string,
  mirrorDriveId: string,
  result: SyncResult
) {
  // Ensure mirror folder exists
  const mirrorFolderId = await ensureMirrorFolder(
    drive,
    prodFolder.name!,
    mirrorParentId,
    mirrorDriveId
  );

  // List children of this prod folder (prod is not a shared drive — no driveId)
  const children = await listDirectChildren(drive, prodFolder.id!);

  for (const child of children) {
    if (child.mimeType === "application/vnd.google-apps.folder") {
      await syncFolder(
        drive,
        child,
        mirrorFolderId,
        mirrorDriveId,
        result
      );
    } else {
      try {
        await syncFile(drive, child, mirrorFolderId, mirrorDriveId, result);
      } catch (err: any) {
        const msg = `Error copying ${child.name}: ${err.message}`;
        console.error(`[mirror] ${msg}`);
        result.errors.push(msg);
      }
    }
  }
}

/** Copy a single file to the mirror if new or updated. */
async function syncFile(
  drive: drive_v3.Drive,
  prodFile: drive_v3.Schema$File,
  mirrorParentId: string,
  mirrorDriveId: string,
  result: SyncResult
) {
  const status = await findMirrorFile(
    drive,
    prodFile.name!,
    mirrorParentId,
    mirrorDriveId,
    prodFile.modifiedTime!
  );

  if (status.exists && !status.outdated) {
    result.filesSkipped++;
    return;
  }

  // If outdated, delete the old mirror copy first
  if (status.exists && status.outdated && status.mirrorFileId) {
    await drive.files.delete({
      fileId: status.mirrorFileId,
      supportsAllDrives: true,
    });
  }

  // Copy the file from prod to mirror
  await drive.files.copy({
    fileId: prodFile.id!,
    requestBody: {
      name: prodFile.name,
      parents: [mirrorParentId],
    },
    supportsAllDrives: true,
    fields: "id",
  });

  result.filesCopied++;
  console.log(`[mirror] Copied: ${prodFile.name}`);
}
