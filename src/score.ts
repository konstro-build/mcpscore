import { checkSchema } from "./checks/schema.js";
import { checkDescriptions } from "./checks/descriptions.js";
import { checkAnnotations } from "./checks/annotations.js";
import { checkReliability } from "./checks/reliability.js";
import { introspect } from "./introspect.js";
import type { Scorecard, ServerSpec } from "./types.js";

export function grade(total: number): string {
  if (total >= 90) return "A";
  if (total >= 80) return "B";
  if (total >= 70) return "C";
  if (total >= 60) return "D";
  if (total >= 40) return "E";
  return "F";
}

export async function scoreServer(spec: ServerSpec): Promise<Scorecard> {
  const r = await introspect(spec);
  const checks = [
    checkSchema(r.tools),
    checkDescriptions(r.tools),
    checkAnnotations(r.tools),
    checkReliability(r.connected, r.tools.length, r.ms),
  ];
  const total = checks.reduce((s, c) => s + c.points, 0);
  return {
    id: spec.id,
    label: spec.label,
    tier: "measured",
    total,
    grade: grade(total),
    toolCount: r.tools.length,
    checks,
    connected: r.connected,
    error: r.error,
    vendor: spec.vendor,
    repo: spec.repo,
    ms: r.ms,
  };
}
