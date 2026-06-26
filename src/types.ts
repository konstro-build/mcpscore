export interface McpTool {
  name: string;
  description?: string;
  inputSchema?: {
    type?: string;
    properties?: Record<string, unknown>;
    required?: string[];
    [k: string]: unknown;
  };
  annotations?: {
    title?: string;
    readOnlyHint?: boolean;
    destructiveHint?: boolean;
    idempotentHint?: boolean;
    openWorldHint?: boolean;
  };
}

export interface ServerSpec {
  id: string;
  label: string;
  runner: "npx" | "uvx";
  package: string;
  args: string[];
  transport: "stdio";
  auth: "none" | "key";
  vendor?: string;
  repo?: string;
}

export interface CheckResult {
  key: string;
  label: string;
  points: number;
  max: number;
  detail: string;
}

export interface Scorecard {
  id: string;
  label: string;
  tier: "measured" | "metadata";
  total: number;
  grade: string;
  toolCount: number;
  checks: CheckResult[];
  connected: boolean;
  error?: string;
  vendor?: string;
  repo?: string;
  ms?: number;
}
