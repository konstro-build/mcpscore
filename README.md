# mcpscore

**Score any MCP server on the quality and honesty of its tool definitions — and get a badge for it.**

[![npm](https://img.shields.io/npm/v/@konstro-build/mcpscore?color=cb3837&logo=npm)](https://www.npmjs.com/package/@konstro-build/mcpscore)
[![MCP Quality](https://img.shields.io/badge/MCP%20Quality-86%2F100-green)](https://github.com/konstro-build/mcpscore)
[![license](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

<p align="center">
  <img src="assets/demo.svg" alt="mcpscore scoring the 7 official MCP servers" width="780">
</p>

MCP servers are multiplying fast — but nobody measures whether their tools are actually well-built. Are the input schemas well-formed? Do tools carry real descriptions an LLM can act on? Do they declare which tools are **destructive**? `mcpscore` connects to a live MCP server, calls `tools/list`, and grades exactly what it finds — 0–100, with a one-line embeddable badge.

It doesn't read marketing. It reads the server.

---

## The first leaderboard — the 7 official MCP servers

| # | Server | Score | Grade | Tools | Schema | Descriptions | Safety | Reliability |
|--:|--------|------:|:-----:|------:|-------:|-------------:|-------:|------------:|
| 1 | Time | **100** | A | 2 | 30/30 | 30/30 | 20/20 | 20/20 |
| 2 | Filesystem | **94** | A | 14 | 30/30 | 24/30 | 20/20 | 20/20 |
| 3 | Git | **90** | A | 12 | 30/30 | 20/30 | 20/20 | 20/20 |
| 4 | Everything | **80** | B | 13 | 30/30 | 30/30 | 0/20 | 20/20 |
| 5 | Sequential Thinking | **80** | B | 1 | 30/30 | 30/30 | 0/20 | 20/20 |
| 6 | Fetch | **80** | B | 1 | 30/30 | 30/30 | 0/20 | 20/20 |
| 7 | Memory | **76** | C | 9 | 30/30 | 26/30 | 0/20 | 20/20 |

**The finding that surprised me:** **4 of the 7 official servers declare zero safety annotations** (`readOnlyHint` / `destructiveHint`). An AI agent calling them literally cannot tell which tools only read data and which can delete it. Schemas are uniformly excellent; *safety honesty* is where even the reference servers fall down.

> Full machine-readable results in [`results/scores.json`](./results/scores.json). Regenerate anytime with `mcpscore run`.

---

## How it scores (0–100)

| Check | Points | What it measures |
|---|--:|---|
| **Schema honesty** | 30 | Every tool's `inputSchema` is a well-formed object with typed parameters — not an empty or untyped blob. |
| **Description quality** | 30 | Every tool has a real description (not just its name), and its parameters are documented. |
| **Safety honesty** | 20 | Tools declare `readOnlyHint` / `destructiveHint` so an agent knows which ones mutate state. |
| **Reliability** | 20 | The server actually connects, answers `tools/list` in time, and exposes real tools. |

Every score is **measured live** — mcpscore spawns the server, completes the MCP handshake, and inspects the real tools. It never scores a server it couldn't connect to.

---

## Use it

No install — run it straight from npm:

```bash
npx @konstro-build/mcpscore run            # score the seed servers -> leaderboard
npx @konstro-build/mcpscore score memory   # one server, full 4-check breakdown
npx @konstro-build/mcpscore badge memory   # print the README badge markdown
```

Or clone and build from source:

```bash
git clone https://github.com/konstro-build/mcpscore
cd mcpscore && npm install && npm run build
node dist/index.js run
```

---

## Get your badge

Run `mcpscore score <your-server>`, then paste this into your README (swap in your score):

```md
[![MCP Quality](https://img.shields.io/badge/MCP%20Quality-87%2F100-green)](https://github.com/konstro-build/mcpscore)
```

---

## Add your server

Open a PR adding your server to [`data/servers.json`](./data/servers.json) (id, label, runner, package, args). If it runs without credentials, mcpscore will measure it on the next run. Credentialed and remote/HTTP servers are on the roadmap.

---

## Roadmap

- Dynamic, **auto-updating** badge endpoint (score refreshes itself)
- Remote / Streamable-HTTP servers + credentialed servers
- The full public registry (hundreds of servers), not just the seed list
- A hosted web leaderboard
- More published versions + a global-install path

---

## Why

Built in the open as a one-night experiment: if MCP is going to be the USB-C of AI tools, someone should measure whether the tools are actually well-made. Feedback and PRs welcome.

MIT licensed.
