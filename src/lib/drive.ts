// Google Drive client — placeholder for Step 2+
// Uses ai-gateway@ service account credentials from env vars.
// Never writes to prod. All new files go to Working drive.

import { config } from "./config";

export class DriveClient {
  // Initialized with ai-gateway@ refresh token from Vercel env vars.
  // Implementation comes in Step 2 (mirror sync) and Step 4 (read tools).

  async listRooms(): Promise<{ id: string; name: string }[]> {
    // Step 4: list T01-T23 from Source Mirror
    throw new Error("Not implemented — build Step 4");
  }

  async fetchFile(_fileId: string): Promise<string> {
    // Step 4: read file content, paginate large files
    throw new Error("Not implemented — build Step 4");
  }

  async searchFiles(
    _query: string,
    _driveId?: string
  ): Promise<{ id: string; name: string; path: string }[]> {
    // Step 4: search names and content in Mirror and Working
    throw new Error("Not implemented — build Step 4");
  }

  async createFile(
    _room: string,
    _folder: string,
    _name: string,
    _content: string
  ): Promise<string> {
    // Step 5: create in Working drive. Never overwrites — existing name saves as v2.
    if (!config.drives.working) {
      throw new Error("Working drive ID not configured");
    }
    throw new Error("Not implemented — build Step 5");
  }

  async mirrorSync(): Promise<{ copied: number; superseded: number }> {
    // Step 2: nightly copy of prod to Source Mirror
    throw new Error("Not implemented — build Step 2");
  }
}
