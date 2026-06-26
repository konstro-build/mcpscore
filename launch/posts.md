# Launch posts — mcpscore (Rehan posts these, in his voice)

> Rule: lead with the FINDING, not a pitch. You're showing work, not selling.
> The hook is the real data: **4 of the 7 official MCP servers declare zero safety annotations.**
> Post after the GitHub repo is live (swap in the real repo URL everywhere).
> Timing: US daytime is best for HN/Reddit (roughly IST 6:30pm–1am). Post HN first, then Reddit, then X.

---

## 1. Show HN

**Title** (<= 80 chars):
`Show HN: mcpscore – I scored the official MCP servers' tool quality`

**Body:**
```
MCP servers are everywhere now, but I couldn't find anything that measures whether a
server's tools are actually well-built — so I built a small CLI that connects to a live
MCP server, calls tools/list, and grades what it finds on 4 things: schema honesty,
description quality, safety annotations, and reliability (0-100).

I ran it on the 7 official reference servers first. The thing that surprised me: 4 of the 7
declare ZERO safety annotations (readOnlyHint/destructiveHint). So an agent calling them
can't tell which tools just read data and which can delete it. Schemas were uniformly great;
"does it tell you what's destructive" is where even the reference servers fall down.

It's measured live — it never scores a server it couldn't actually connect to. Each server
also gets an embeddable badge.

Repo (MIT): https://github.com/konstro-build/mcpscore
Leaderboard: https://github.com/konstro-build/mcpscore/blob/main/results/LEADERBOARD.md
Try it: npx @konstro-build/mcpscore run

Would love feedback on the scoring rubric — especially what other quality signals matter
to people actually shipping MCP servers.
```

---

## 2. r/LocalLLaMA  (and cross-post to r/mcp if it exists)

**Title:**
`I scored the 7 official MCP servers' tool quality — 4 of 7 declare zero safety annotations`

**Body:**
```
I kept wondering whether the MCP servers I plug into my agents are actually well-built, so I
wrote a tiny open-source CLI (mcpscore) that connects to a live server, calls tools/list, and
grades the real tools on 4 axes: schema honesty (30), description quality (30), safety
annotations (20), reliability (20).

First run, the official reference servers:

  Time 100 | Filesystem 94 | Git 90 | Everything 80 | Sequential-Thinking 80 | Fetch 80 | Memory 76

Average 86/100. Schemas are great across the board. But 4 of the 7 declare NO readOnlyHint/
destructiveHint at all — meaning an agent can't tell which of their tools mutate state vs just
read. For tools you're letting an LLM call autonomously, that seems like it actually matters.

It's all measured live (it won't score a server it can't connect to), MIT licensed, and you can
add your own server with a PR. Repo + full leaderboard:
https://github.com/konstro-build/mcpscore

What other signals would you want scored? I'm thinking error handling on bad input and
output-schema coverage next.
```

---

## 3. X / build-in-public (short thread)

**Tweet 1:**
```
I scored the 7 official MCP servers on the quality of their tool definitions.

Schemas: excellent.
Safety: 4 of 7 declare ZERO read-only/destructive hints — so an agent can't tell which tools
delete data and which just read it.

Built a tiny open-source CLI to measure it. 🧵
```

**Tweet 2:**
```
mcpscore connects to a live MCP server, calls tools/list, and grades the real tools 0–100 on:
• schema honesty
• description quality
• safety annotations
• reliability

No marketing read. It reads the server.
```

**Tweet 3:**
```
First leaderboard:

Time 100 · Filesystem 94 · Git 90 · Everything 80 · Sequential-Thinking 80 · Fetch 80 · Memory 76

Avg 86/100. Every server gets an embeddable badge.

MIT, PRs welcome 👇
github.com/konstro-build/mcpscore
```

(Attach a screenshot of the terminal scorecard or the leaderboard table to Tweet 1 — visuals carry on X.)

---

## After posting — what to watch (48h signal, agreed)
Continue if ANY of: 10+ GitHub stars · 3+ genuine "this is useful" comments · 1 real inbound issue/DM.
Zero across all channels -> re-aim the title/angle (lead even harder with the safety-annotation
finding) and post once more before deciding. Reply to EVERY comment — replies are the channel.
