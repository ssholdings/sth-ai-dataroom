import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { SignInButton } from "./sign-in-button";

export default async function Home({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const session = await getServerSession(authOptions);

  if (session) {
    redirect("/dashboard");
  }

  const error = searchParams?.error;

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--navy)",
      }}
    >
      <div
        style={{
          textAlign: "center",
          color: "var(--white)",
          maxWidth: 420,
          padding: 40,
        }}
      >
        <h1
          style={{
            fontSize: 28,
            fontWeight: 600,
            marginBottom: 8,
          }}
        >
          STH AI Data Room
        </h1>
        <p
          style={{
            fontSize: 16,
            opacity: 0.7,
            marginBottom: 40,
          }}
        >
          Simple Technology Holdings
        </p>

        <SignInButton />

        {error && (
          <p
            style={{
              marginTop: 20,
              color: "#FCA5A5",
              fontSize: 14,
            }}
          >
            {error === "AccessDenied"
              ? "Access denied. Only STH Workspace accounts can sign in."
              : "Something went wrong. Please try again."}
          </p>
        )}
      </div>
    </main>
  );
}
