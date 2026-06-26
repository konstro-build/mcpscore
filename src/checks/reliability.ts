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
  let points = 12;
  if (toolCount > 0) points += 4;
  if (ms < 8000) points += 4;
  else if (ms < 20000) points += 2;
  points = Math.min(points, max);
  return {
    key: "reliability",
    label: "Reliability",
    points,
    max,
    detail: `Connected and listed ${toolCount} tools in ${(ms / 1000).toFixed(1)}s.`,
  };
}
