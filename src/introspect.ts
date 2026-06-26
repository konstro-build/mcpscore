import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import os from "node:os";
import type { McpTool, ServerSpec } from "./types.js";

export interface IntrospectResult {
  connected: boolean;
  tools: McpTool[];
  ms: number;
  error?: string;
}

const isWin = process.platform === "win32";

function resolveCommand(runner: ServerSpec["runner"]): string {
  // On Windows, npx is a .cmd shim (not auto-resolved by raw spawn); uvx is a .exe (auto-resolved).
  if (runner === "npx") return isWin ? "npx.cmd" : "npx";
  return "uvx";
}

function buildArgs(spec: ServerSpec): string[] {
  const extra = spec.args.map((a) => (a === "{TMPDIR}" ? os.tmpdir() : a));
  if (spec.runner === "npx") return ["-y", spec.package, ...extra];
  return [spec.package, ...extra];
}

function withTimeout<T>(p: Promise<T>, ms: number, what: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(`timeout after ${ms}ms (${what})`)), ms);
    p.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      },
    );
  });
}

/**
 * Spawn an MCP server over stdio, connect, and call tools/list.
 * Returns the real tools the server exposes (or an error if it can't be reached).
 */
export async function introspect(
  spec: ServerSpec,
  connectTimeout = 120_000,
  listTimeout = 30_000,
): Promise<IntrospectResult> {
  const start = Date.now();
  const client = new Client({ name: "mcpscore", version: "0.1.0" });
  const transport = new StdioClientTransport({
    command: resolveCommand(spec.runner),
    args: buildArgs(spec),
    env: process.env as Record<string, string>,
    stderr: "ignore",
  });
  try {
    await withTimeout(client.connect(transport), connectTimeout, "connect");
    const res = await withTimeout(client.listTools(), listTimeout, "tools/list");
    const tools = ((res as { tools?: McpTool[] })?.tools ?? []) as McpTool[];
    return { connected: true, tools, ms: Date.now() - start };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { connected: false, tools: [], ms: Date.now() - start, error: message };
  } finally {
    try {
      await client.close();
    } catch {
      /* ignore close errors */
    }
  }
}
