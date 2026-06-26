import type { CheckResult, McpTool } from "../types.js";

/**
 * Schema honesty (0-30): are tool inputSchemas well-formed JSON Schema objects
 * with typed parameters? Penalizes empty/missing schemas and untyped params.
 */
export function checkSchema(tools: McpTool[]): CheckResult {
  const max = 30;
  if (tools.length === 0) {
    return { key: "schema", label: "Schema honesty", points: 0, max, detail: "No tools to evaluate." };
  }
  let good = 0;
  const bad: string[] = [];
  for (const t of tools) {
    const s = t.inputSchema;
    const okType = s?.type === "object";
    const props = (s?.properties ?? {}) as Record<string, Record<string, unknown>>;
    let typedOk = true;
    for (const def of Object.values(props)) {
      const typed =
        def &&
        (typeof def.type !== "undefined" ||
          "anyOf" in def ||
          "oneOf" in def ||
          "allOf" in def ||
          "$ref" in def ||
          "enum" in def);
      if (!typed) {
        typedOk = false;
        break;
      }
    }
    if (okType && typedOk) good++;
    else bad.push(t.name);
  }
  const points = Math.round((good / tools.length) * max);
  const detail =
    bad.length === 0
      ? `All ${tools.length} tools expose well-formed object schemas with typed params.`
      : `${good}/${tools.length} tools have clean schemas; loose/untyped: ${bad.slice(0, 5).join(", ")}${bad.length > 5 ? "..." : ""}.`;
  return { key: "schema", label: "Schema honesty", points, max, detail };
}
