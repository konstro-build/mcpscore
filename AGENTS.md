# mcpscore — agent context

mcpscore is an open-source CLI that scores public MCP (Model Context Protocol) servers on the
**quality and honesty of their tool definitions** — not security. It connects to a server,
calls `tools/list`, and grades the real tools on 4 checks (schema honesty, description quality,
safety annotations, reliability) into a 0-100 score, a leaderboard, and an embeddable shields badge.

## Why it exists
The distribution mechanic IS the product: server authors embed their badge, so their READMEs market
mcpscore for free. Built as a one-night build-in-public probe (June 2026).

## Run it
- `npm install` then `npm run build`
- `node dist/index.js run` — score all seed servers -> results/scores.json + results/LEADERBOARD.md
- `node dist/index.js score memory` — score one server
- `npm run dev -- run` — run straight from TS without building (tsx)

## Layout
- `data/servers.json` — seed list of servers to score (the no-auth, locally-runnable core)
- `src/introspect.ts` — connects via stdio (MCP SDK 1.x) and lists tools
- `src/checks/*` — the 4 scoring checks
- `src/score.ts` — combines checks into a 0-100 scorecard
- `src/leaderboard.ts` / `src/badge.ts` — outputs
- `results/` — generated, committed (the data story)

## Conventions
- TypeScript ESM, Node >=18, stable `@modelcontextprotocol/sdk@^1.29` (NOT the v2 alpha).
- Ship before perfect. Stay honest: never claim a measured score for a server we couldn't connect to.

## Roadmap
Dynamic auto-updating badge endpoint, remote/HTTP servers, web leaderboard, npm publish, Polar monetization.
