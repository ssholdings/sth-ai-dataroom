/**
 * STH AI Data Room — Shared configuration.
 */

export const config = {
  allowedDomains: ["simpletechholdings.com"],
  drives: {
    prod: "1eRAF47OHx--tdIivYfyupbFgK-MjWgLG",
    mirror: "0AImxwls41x97Uk9PVA",
    working: "0AHsZr14_Pm4sUk9PVA",
    governance: "0ACkQFviX-4B_Uk9PVA",
  },
};

// ---- Also exported for mirror.ts ----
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
