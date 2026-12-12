import Link from "next/link";

export default function Unauthorized() {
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
        <h1 style={{ fontSize: 24, fontWeight: 600, marginBottom: 12 }}>
          Access denied
        </h1>
        <p style={{ fontSize: 16, opacity: 0.7, marginBottom: 32 }}>
          Only Simple Technology Holdings Workspace accounts can sign in to
          the AI Data Room.
        </p>
        <Link
          href="/"
          className="btn btn-outline"
          style={{ color: "var(--white)", borderColor: "rgba(255,255,255,0.3)" }}
        >
          Back to sign in
        </Link>
      </div>
    </main>
  );
}
