PD Tools Orchestrator (Fastify + MCP)

Overview
- TypeScript service that starts and manages ProjectDiscovery CLI tools.
- Exposes HTTP API and an MCP server (stdio + optional HTTP transport).
- Streams stdout/stderr via SSE and persists all outputs into MariaDB using Drizzle ORM.

Requirements
- Node.js 22+
- pnpm (Corepack-enabled)
- MariaDB reachable at DATABASE_URL
- PD tool binaries in PATH (e.g., httpx, naabu). Optionally install via pdtm.

Setup
1. Copy .env with DATABASE_URL.
2. Install deps: corepack enable && corepack prepare pnpm@latest --activate && pnpm i
3. Generate migrations: pnpm db:generate
4. Apply migrations: pnpm migrate
5. Start dev: pnpm dev

HTTP API
- POST /runs → { runId }
- GET /runs/:id → run metadata and lastSeq
- GET /runs/:id/stream → SSE: events stdout/stderr per chunk, and done
- GET /runs/:id/result → parsed rows + artifacts
- POST /runs/:id/stdin → write to child stdin
- POST /runs/:id/kill → terminate run
- POST /tools/httpx → { targets, flags, extra } → { runId }
- POST /tools/naabu → { hosts, flags, extra } → { runId }

Examples
curl -sS localhost:3000/health

curl -sS -X POST localhost:3000/tools/httpx \
  -H 'content-type: application/json' \
  -d '{"targets":["https://example.com"],"flags":{"techDetect":true}}'

curl -sS localhost:3000/runs/<id>
curl -Ns localhost:3000/runs/<id>/stream
curl -sS localhost:3000/runs/<id>/result

MCP
- Stdio MCP server starts with the process. Tools: start_httpx, start_naabu.
- Resources:
  - runs://{id}.json
  - runs://{id}/log.ndjson

Notes
- Parser persists JSONL for tools on process exit; SSE streams live.
- Extend src/http/routes/tools/* for more tools and flags; add parsers in src/domain/parser.ts.

