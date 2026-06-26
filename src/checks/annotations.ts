import type { CheckResult, McpTool } from "../types.js";

/**
 * Safety honesty (0-20): do tools declare annotations (readOnlyHint / destructiveHint)
 * so an agent can tell which tools mutate state? Most servers declare none -- a real finding.
 */
export function checkAnnotations(tools: McpTool[]): CheckResult {
  const max = 20;
  if (tools.length === 0) {
    return { key: "annotations", label: "Safety honesty", points: 0, max, detail: "No tools to evaluate." };
  }
  let annotated = 0;
  for (const t of tools) {
    const a = t.annotations;
    if (a && (typeof a.readOnlyHint === "boolean" || typeof a.destructiveHint === "boolean")) annotated++;
  }
  const points = Math.round((annotated / tools.length) * max);
  const detail =
    annotated === 0
      ? "No tools declare read-only/destructive hints -- an agent can't tell which mutate state."
      : `${annotated}/${tools.length} tools declare safety annotations.`;
  return { key: "annotations", label: "Safety honesty", points, max, detail };
}
