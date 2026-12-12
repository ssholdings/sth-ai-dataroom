"use client";

import { signIn } from "next-auth/react";

export function SignInButton() {
  return (
    <button
      onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
      className="btn btn-primary"
      style={{ fontSize: 16, padding: "14px 32px" }}
    >
      Sign in with Google
    </button>
  );
}
