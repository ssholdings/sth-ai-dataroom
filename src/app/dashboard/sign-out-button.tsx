"use client";

import { signOut } from "next-auth/react";

export default function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/" })}
      style={{
        background: "transparent",
        border: "1px solid rgba(255,255,255,0.2)",
        color: "rgba(255,255,255,0.7)",
        padding: "0.35rem 0.75rem",
        borderRadius: "6px",
        cursor: "pointer",
        fontSize: "0.8rem",
      }}
    >
      Sign out
    </button>
  );
}
