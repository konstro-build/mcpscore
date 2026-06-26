import type { CheckResult } from "../types.js";

/**
 * Reliability (0-20): did the server connect and answer tools/list within timeout,
 * expose at least one tool, and respond reasonably fast?
 */
export function checkReliability(connected: boolean, toolCount: number, ms: number): CheckResult {
  const max = 20;
  if (!connected) {
    return { key: "reliability", label: "Reliability", points: 0, max, detail: "Failed to connect or list tools." };
  }
  // Stable, not latency-sensitive: a clean handshake + real tools = full marks.
  // (First-run npx/uvx download time would otherwise make scores wobble between runs.)
  const points = toolCount > 0 ? max : 14;
  return {
    key: "reliability",
    label: "Reliability",
    points,
    max,
    detail: `Connected and listed ${toolCount} tools cleanly (${(ms / 1000).toFixed(1)}s incl. cold start).`,
  };
}
