/**
 * STH AI Data Room — Shared configuration.
 */

// ---- App config (used by auth.ts) ----
export const config = {
  allowedDomains: ["simpletechholdings.com"],
};

// ---- Email domain restriction ----
export const STH_DOMAIN = "simpletechholdings.com";

// ---- Google Drive IDs ----
export const DRIVES = {
  prod: {
    parentId: "1eRAF47OHx--tdIivYfyupbFgK-MjWgLG",
  },
  mirror: {
    id: "0AImxwls41x97Uk9PVA",
  },
  working: {
    id: "0AHsZr14_Pm4sUk9PVA",
  },
  governance: {
    id: "0ACkQFviX-4B_Uk9PVA",
  },
} as const;
