# STH AI Data Room System — Build Status

Updated: 2026-12-11

## Current step

**Step 1: Repository and app skeleton** — in progress

## Done

| Step | What | Date |
|------|------|------|
| — | Google Drive access confirmed (staging folder, T16 zvky) | 2026-12-11 |
| — | GitHub repo created (ssholdings/sth-ai-dataroom) | 2026-12-11 |
| C1 | App skeleton pushed (Next.js + Google auth + MCP stub) | 2026-12-11 |

## Next

- Satish: deploy to Vercel, paste OAuth secrets into env vars
- Satish: test sign-in (STH account works, non-STH refused)
- Then: Step 2 — mirror sync

## Blocked on a person

| What | Who | Why |
|------|-----|-----|
| A1: Create ai-gateway@ Workspace account | Satish | Needs password manager |
| A2: Grant Satish access (admin role, drives, Cloud, Vercel) | Prashanth | Account owner |
| A3: Pay for Vercel Pro and Google Cloud | Prashanth | Payment |
| B1: Create three shared drives | Satish | After A2 |
| C2: Google Cloud setup (APIs, OAuth client) | Satish | After A2 |

## Build plan (9 steps)

1. ~~Repo and app skeleton~~ ← current
2. Mirror sync (read prod as ai-gateway@, copy to Source Mirror)
3. Nightly snapshots with 90-day cleanup
4. Gateway read tools (start_session, list_rooms, search, fetch)
5. Gateway write tools (create_file, edit_working_file, update_irl)
6. Memory tools (remember, recall, flag_conflict, undo_my_change)
7. Activity log, Telegram alerts, weekly digest
8. Dashboard hub (templates, registry, admin pages)
9. Feedback tools (suggest_change, report_issue, my_contributions)
