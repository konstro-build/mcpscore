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

function colorByPct(pct: number, s: string): string {
  if (pct >= 80) return pc.green(s);
  if (pct >= 60) return pc.yellow(s);
  return pc.red(s);
}

function printCard(c: Scorecard): void {
  console.log("");
  console.log(`  ${pc.bold(c.label)}  ${colorByPct(c.total, pc.bold(`${c.total}/100`))} ${pc.dim(`(${c.grade})`)}`);
  if (!c.connected) {
    console.log(`  ${pc.red("x could not connect")} ${pc.dim(c.error ?? "")}`);
    return;
  }
  console.log(`  ${pc.dim(`${c.toolCount} tools | ${((c.ms ?? 0) / 1000).toFixed(1)}s`)}`);
  for (const ch of c.checks) {
    const label = `${ch.points}/${ch.max}`.padEnd(7);
    console.log(`    ${colorByPct((ch.points / ch.max) * 100, label)} ${ch.label}`);
    console.log(`      ${pc.dim(ch.detail)}`);
  }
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
    const specs = loadSpecs();
    console.log(pc.bold(`\nScoring ${specs.length} MCP servers...\n`));
    const cards: Scorecard[] = [];
    for (const spec of specs) {
      process.stdout.write(pc.dim(`  - ${spec.label.padEnd(22)} `));
      const card = await scoreServer(spec);
      cards.push(card);
      console.log(card.connected ? colorByPct(card.total, `${card.total}/100`) : pc.red("failed"));
    }
    const { scoresPath, leaderboardPath } = writeResults(cards, RESULTS);
    console.log(pc.green(`\nWrote ${path.relative(ROOT, scoresPath)} and ${path.relative(ROOT, leaderboardPath)}\n`));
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
    printCard(await scoreServer(spec));
    console.log("");
  });

program
  .command("leaderboard")
  .description("Print the current leaderboard")
  .action(() => {
    const p = path.join(RESULTS, "LEADERBOARD.md");
    if (!fs.existsSync(p)) {
      console.error(pc.red("No leaderboard yet -- run `mcpscore run` first."));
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
