#!/usr/bin/env node
import { Command } from "commander";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pc from "picocolors";
import { scoreServer } from "./score.js";
import { writeResults } from "./leaderboard.js";
import { badgeMarkdown } from "./badge.js";
import type { ServerSpec, Scorecard } from "./types.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = path.join(ROOT, "data", "servers.json");
const RESULTS = path.join(ROOT, "results");

function loadSpecs(): ServerSpec[] {
  const raw = JSON.parse(fs.readFileSync(DATA, "utf8")) as { measured?: ServerSpec[] };
  return raw.measured ?? [];
}

function colorFor(score: number): (s: string) => string {
  return score >= 80 ? pc.green : score >= 60 ? pc.yellow : pc.red;
}

/** A 10-char score bar: filled portion colored by score, rest dimmed. */
function bar(pct: number, width = 10): string {
  const f = Math.max(0, Math.min(width, Math.round((pct / 100) * width)));
  return colorFor(pct)("█".repeat(f)) + pc.dim("░".repeat(width - f));
}

function pad(s: string, n: number): string {
  return s.length >= n ? s.slice(0, n) : s + " ".repeat(n - s.length);
}

function banner(): void {
  console.log("");
  console.log(`  ${pc.bold(pc.cyan("mcpscore"))} ${pc.dim("· MCP server quality, measured live")}`);
}

function printScorecard(c: Scorecard): void {
  const col = colorFor(c.total);
  console.log("");
  console.log(`  ${pc.bold(c.label)}  ${col(pc.bold(`${c.total}/100`))} ${pc.dim(`grade ${c.grade}`)}`);
  if (!c.connected) {
    console.log(`  ${pc.red("× could not connect")} ${pc.dim(c.error ?? "")}\n`);
    return;
  }
  console.log(`  ${pc.dim(`${c.toolCount} tools · ${((c.ms ?? 0) / 1000).toFixed(1)}s`)}`);
  console.log("");
  for (const ch of c.checks) {
    const pct = (ch.points / ch.max) * 100;
    console.log(`  ${bar(pct)}  ${pad(ch.label, 20)} ${colorFor(pct)(`${ch.points}/${ch.max}`)}`);
    console.log(pc.dim(`               ${ch.detail}`));
  }
  console.log("");
}

function printLeaderboard(cards: Scorecard[]): void {
  const ranked = [...cards].sort((a, b) => b.total - a.total);
  const measured = ranked.filter((c) => c.connected);
  const tools = measured.reduce((s, c) => s + c.toolCount, 0);
  const avg = measured.length ? Math.round(measured.reduce((s, c) => s + c.total, 0) / measured.length) : 0;
  const noAnn = measured.filter((c) => (c.checks.find((x) => x.key === "annotations")?.points ?? 0) === 0).length;

  console.log("");
  console.log(`  ${pc.bold("MCP Quality Leaderboard")}`);
  console.log(`  ${pc.dim("rank  server                 score              grade")}`);
  ranked.forEach((c, i) => {
    const col = colorFor(c.total);
    const rank = pc.dim(pad(`${i + 1}`, 3));
    const name = pad(c.label, 22);
    const score = `${bar(c.total)} ${col(pad(String(c.total), 3))}`;
    console.log(`  ${rank}  ${name} ${score}      ${col(pc.bold(c.grade))}`);
  });
  console.log("");
  console.log(`  ${pc.dim(`${measured.length} servers · ${tools} tools · avg ${avg}/100`)}`);
  if (noAnn > 0) {
    console.log(
      `  ${pc.yellow(`⚠  ${noAnn}/${measured.length} servers declare zero safety hints`)} ${pc.dim("— an agent can't tell which of their tools mutate state")}`,
    );
  }
  console.log("");
}

const program = new Command();
program
  .name("mcpscore")
  .description("Score public MCP servers on the quality and honesty of their tool definitions.")
  .version("0.1.0");

program
  .command("run")
  .description("Score every seed server and write the leaderboard")
  .action(async () => {
    banner();
    const specs = loadSpecs();
    console.log(pc.dim(`  scoring ${specs.length} servers — each spawned live (first run downloads them)\n`));
    const cards: Scorecard[] = [];
    for (const spec of specs) {
      process.stdout.write(`  ${pc.dim("·")} ${pad(spec.label, 22)} `);
      const card = await scoreServer(spec);
      cards.push(card);
      console.log(card.connected ? colorFor(card.total)(`${card.total}/100`) : pc.red("failed"));
    }
    printLeaderboard(cards);
    const { scoresPath, leaderboardPath } = writeResults(cards, RESULTS);
    console.log(`  ${pc.green("✓")} ${pc.dim(`wrote ${path.relative(ROOT, scoresPath)} + ${path.relative(ROOT, leaderboardPath)}`)}\n`);
  });

program
  .command("score")
  .argument("<id>", "server id from data/servers.json")
  .description("Score a single server and print its scorecard")
  .action(async (id: string) => {
    const spec = loadSpecs().find((s) => s.id === id);
    if (!spec) {
      console.error(pc.red(`Unknown server: ${id}`));
      process.exit(1);
    }
    banner();
    printScorecard(await scoreServer(spec));
  });

program
  .command("leaderboard")
  .description("Print the current leaderboard")
  .action(() => {
    const p = path.join(RESULTS, "LEADERBOARD.md");
    if (!fs.existsSync(p)) {
      console.error(pc.red("No leaderboard yet — run `mcpscore run` first."));
      process.exit(1);
    }
    console.log(fs.readFileSync(p, "utf8"));
  });

program
  .command("badge")
  .argument("<id>", "server id from data/servers.json")
  .description("Print the README badge markdown for a server")
  .action(async (id: string) => {
    const spec = loadSpecs().find((s) => s.id === id);
    if (!spec) {
      console.error(pc.red(`Unknown server: ${id}`));
      process.exit(1);
    }
    const card = await scoreServer(spec);
    console.log("\n" + badgeMarkdown(card.total) + "\n");
  });

program.parseAsync();
