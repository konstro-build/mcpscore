import type { CheckResult, McpTool } from "../types.js";

/**
 * Description quality (0-30): does every tool carry a real description (>=20 chars),
 * and are its parameters documented? Tool-level descriptions weigh 22, params 8.
 */
export function checkDescriptions(tools: McpTool[]): CheckResult {
  const max = 30;
  if (tools.length === 0) {
    return { key: "descriptions", label: "Description quality", points: 0, max, detail: "No tools to evaluate." };
  }
  let toolDescOk = 0;
  let paramTotal = 0;
  let paramDescribed = 0;
  const missing: string[] = [];
  for (const t of tools) {
    const d = (t.description ?? "").trim();
    if (d.length >= 20) toolDescOk++;
    else missing.push(t.name);
    const props = (t.inputSchema?.properties ?? {}) as Record<string, { description?: unknown }>;
    for (const def of Object.values(props)) {
      paramTotal++;
      const pd = def?.description;
      if (pd && String(pd).trim().length > 0) paramDescribed++;
    }
  }
  const toolScore = (toolDescOk / tools.length) * 22;
  const paramScore = paramTotal === 0 ? 8 : (paramDescribed / paramTotal) * 8;
  const points = Math.round(toolScore + paramScore);
  const detail =
    `${toolDescOk}/${tools.length} tools have real descriptions; ` +
    (paramTotal === 0 ? "no params to document" : `${paramDescribed}/${paramTotal} params documented`) +
    (missing.length ? `. Missing: ${missing.slice(0, 5).join(", ")}${missing.length > 5 ? "..." : ""}` : ".");
  return { key: "descriptions", label: "Description quality", points, max, detail };
}
