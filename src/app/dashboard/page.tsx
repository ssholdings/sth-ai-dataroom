import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import SignOutButton from "./sign-out-button";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/");

  const cards = [
    {
      title: "Gateway",
      value: "Online",
      detail: "MCP endpoint ready · 18 tools registered",
    },
    {
      title: "Data Rooms",
      value: "23",
      detail: "Wave 1 pilot: Skinsauna, Hype, Bitcoin4U, TCR, JoyGame",
    },
    {
      title: "Memory",
      value: "—",
      detail: "Core + dynamic memory available after Step 6",
    },
    {
      title: "Dashboards",
      value: "0",
      detail: "Dashboard hub available after Step 8",
    },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "var(--navy)" }}>
      {/* Header */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "1rem 2rem",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <span
            style={{
              color: "white",
              fontSize: "1.25rem",
              fontWeight: 600,
            }}
          >
            Simple Tech
          </span>
          <span
            style={{
              color: "var(--blue)",
              fontSize: "0.75rem",
              padding: "0.15rem 0.5rem",
              border: "1px solid var(--blue)",
              borderRadius: "4px",
            }}
          >
            AI Data Room
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <span style={{ color: "rgba(255,255,255,0.7)", fontSize: "0.875rem" }}>
            {session.user?.email}
          </span>
          <SignOutButton />
        </div>
      </header>

      {/* Main */}
      <main style={{ padding: "2rem", maxWidth: "960px", margin: "0 auto" }}>
        <h1
          style={{
            color: "white",
            fontSize: "1.5rem",
            fontWeight: 600,
            marginBottom: "0.5rem",
          }}
        >
          Dashboard
        </h1>
        <p
          style={{
            color: "rgba(255,255,255,0.5)",
            fontSize: "0.875rem",
            marginBottom: "2rem",
          }}
        >
          System status — Step 1 skeleton
        </p>

        {/* Cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "1rem",
          }}
        >
          {cards.map((c) => (
            <div key={c.title} className="card">
              <p
                style={{
                  color: "rgba(255,255,255,0.5)",
                  fontSize: "0.75rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  marginBottom: "0.25rem",
                }}
              >
                {c.title}
              </p>
              <p
                style={{
                  color: "white",
                  fontSize: "1.5rem",
                  fontWeight: 600,
                  marginBottom: "0.5rem",
                }}
              >
                {c.value}
              </p>
              <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.8rem" }}>
                {c.detail}
              </p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
