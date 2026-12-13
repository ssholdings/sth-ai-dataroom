/**
 * Google API authentication helpers.
 * - Service account auth for cron jobs (no user session)
 * - Shared Drive client factory
 */
import { google } from "googleapis";

export function getServiceAccountAuth() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const key = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!email || !key) {
    throw new Error(
      "Service account not configured. Set GOOGLE_SERVICE_ACCOUNT_EMAIL and GOOGLE_PRIVATE_KEY in Vercel env vars."
    );
  }

  return new google.auth.JWT(email, undefined, key, [
    "https://www.googleapis.com/auth/drive",
  ]);
}

export function getDriveClient(auth?: InstanceType<typeof google.auth.JWT>) {
  const authClient = auth ?? getServiceAccountAuth();
  return google.drive({ version: "v3", auth: authClient });
}
