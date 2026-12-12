// STH AI Data Room — configuration
// All secrets come from environment variables (Vercel dashboard).
// Drive IDs for the four shared drives.

export const config = {
  // Allowed Google Workspace domains for sign-in
  allowedDomains: (process.env.ALLOWED_DOMAINS || "")
    .split(",")
    .map((d) => d.trim())
    .filter(Boolean),

  // Google Drive folder IDs
  drives: {
    // Prod — read only. NEVER write here.
    prod: process.env.PROD_DRIVE_ID || "1aJ5_2--OuBXjVNjgRsrdt5TzyD78C9M5",
    // Source Mirror — nightly copy of prod
    sourceMirror: process.env.SOURCE_MIRROR_DRIVE_ID || "",
    // Working — team work, memory, projects, analyses
    working: process.env.WORKING_DRIVE_ID || "",
    // AI Governance — guardrails, preferences, core memory, logs
    aiGovernance: process.env.AI_GOVERNANCE_DRIVE_ID || "",
  },

  // AI Governance folder structure
  governance: {
    guardrails: "01 Guardrails",
    preferences: "02 Preferences",
    skills: "03 Skills",
    templates: "04 Templates",
    coreMemory: "05 Core memory",
    logs: "06 Logs",
    dashboards: "07 Dashboards",
    snapshots: "08 Snapshots",
  },

  // Working drive folder structure
  working: {
    index: "00 Index",
    irlUpdatesQueue: "IRL updates queue",
    masterMemory: "00 Master memory",
    crossRoomProjects: "00 Cross-room projects",
  },

  // Nightly job schedule (Dubai time = UTC+4)
  schedule: {
    irlUpdate: "05:00", // Apply IRL updates queue to prod
    mirrorSync: "05:30", // Mirror sync, then room index rebuild
    memoryRebuild: "after sync",
    snapshot: "after rebuild",
    activityDigest: "after snapshot",
  },

  // Wave 1 pilot rooms
  wave1Rooms: ["T05 Skinsauna", "T07 Hype", "T11 TCR", "T02 JoyGame"],

  // Brand
  brand: {
    navy: "#0B2545",
    blue: "#2563EB",
    font: "IBM Plex Sans",
    nameShort: "Simple Tech",
    nameLegal: "Simple Technology Holdings Ltd",
  },
} as const;
