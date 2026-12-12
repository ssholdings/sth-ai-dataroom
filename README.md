# STH AI Data Room System

Shared AI layer over Simple Technology Holdings' target data rooms.

One MCP gateway every AI tool connects through. One dashboard hub for the team.

## Architecture

- **MCP Gateway** (`/api/mcp`) — single connector for Claude and ChatGPT
- **Dashboard Hub** (`/dashboard`) — behind STH Google sign-in
- **Nightly Jobs** — mirror sync, snapshots, memory rebuild
- **Four Google Shared Drives** — prod (read-only), Source Mirror, Working, AI Governance

## Setup

1. Copy `.env.example` to `.env.local`
2. Fill in the Google OAuth credentials and Drive IDs
3. `npm install && npm run dev`

## Deploy

Import this repo in Vercel. Set environment variables in the Vercel dashboard.

## Security

- Prod data room is read-only. Never written by this system.
- Google sign-in limited to STH Workspace accounts.
- No keys or secrets in code. All secrets go in Vercel environment variables.
- Target data rooms hold NDA information. Never shared outside STH drives.
