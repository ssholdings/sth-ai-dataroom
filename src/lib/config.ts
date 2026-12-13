/**
 * STH AI Data Room — Shared configuration.
 *
 * NOTE TO SATISH:
 * This file REPLACES the existing src/lib/config.ts.
 * It keeps everything from Step 1 and adds the DRIVES export for Step 2.
 */

// ---- Email domain restriction ----
export const STH_DOMAIN = "simpletechholdings.com";

// ---- Google Drive IDs ----
export const DRIVES = {
  prod: {
    // Parent folder containing all T## room folders — READ ONLY, never write here.
    // This folder lives in Prashanth's personal Drive (not a shared drive),
    // so there is no driveId for it.
    parentId: "1eRAF47OHx--tdIivYfyupbFgK-MjWgLG",
  },
  mirror: {
    // Source Mirror shared drive — nightly copy of prod
    id: "0AImxwls41x97Uk9PVA",
  },
  working: {
    // Working shared drive — memory, projects, analyses
    id: "0AHsZr14_Pm4sUk9PVA",
  },
  governance: {
    // AI Governance shared drive — guardrails, preferences, core memory, logs
    id: "0ACkQFviX-4B_Uk9PVA",
  },
} as const;
