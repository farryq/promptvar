export interface ContractReport {
  template: string;
  declared: string[];
  provided: string[];
  missing: string[];
  unused: string[];
  valid: boolean;
}

const DOUBLE_BRACE_RE = /\{\{\s*([a-zA-Z_][a-zA-Z0-9_.-]*)\s*\}\}/g;
const DOLLAR_BRACE_RE = /\$\{\s*([a-zA-Z_][a-zA-Z0-9_.-]*)\s*\}/g;
const SINGLE_BRACE_RE = /(?<!\{)(?<!\$)\{\s*([a-zA-Z_][a-zA-Z0-9_.-]*)\s*\}(?!\})/g;

export function extractPlaceholders(template: string): string[] {
  const vars = new Set<string>();
  for (const re of [DOUBLE_BRACE_RE, DOLLAR_BRACE_RE, SINGLE_BRACE_RE]) {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(template)) !== null) {
      vars.add(m[1]);
    }
  }
  return [...vars].sort();
}

export function checkContract(
  template: string,
  vars: Record<string, unknown>,
  label = "prompt.md"
): ContractReport {
  const declared = extractPlaceholders(template);
  const provided = Object.keys(vars).sort();
  const declaredSet = new Set(declared);
  const providedSet = new Set(provided);

  const missing = declared.filter((v) => !providedSet.has(v));
  const unused = provided.filter((v) => !declaredSet.has(v));

  return {
    template: label,
    declared,
    provided,
    missing,
    unused,
    valid: missing.length === 0,
  };
}

export function renderTemplate(
  template: string,
  vars: Record<string, unknown>
): string {
  const lookup = (name: string, fallback: string) =>
    Object.prototype.hasOwnProperty.call(vars, name) && vars[name] !== undefined && vars[name] !== null
      ? String(vars[name])
      : fallback;

  return template
    .replace(DOUBLE_BRACE_RE, (full, name: string) => lookup(name, full))
    .replace(DOLLAR_BRACE_RE, (full, name: string) => lookup(name, full))
    .replace(SINGLE_BRACE_RE, (full, name: string) => lookup(name, full));
}

export function createDemo(): { template: string; vars: Record<string, string> } {
  return {
    template:
      "You are {{role}}.\nAnswer for audience: {audience}.\nContext:\n${context}\nConstraints: {{constraints}}",
    vars: {
      role: "a concise TypeScript reviewer",
      audience: "senior engineers",
      context: "Reviewing PR #42",
      legacy_flag: "unused",
    },
  };
}

export function formatText(r: ContractReport): string {
  const lines = [
    `promptvar: ${r.template} — ${r.valid ? "VALID" : "MISSING VARIABLES"}`,
    `Declared: ${r.declared.length} | Provided: ${r.provided.length} | Missing: ${r.missing.length} | Unused: ${r.unused.length}`,
  ];
  if (r.missing.length > 0) {
    lines.push("", `Missing: ${r.missing.join(", ")}`);
  }
  if (r.unused.length > 0) {
    lines.push(`Unused:  ${r.unused.join(", ")}`);
  }
  return lines.join("\n");
}

export function formatMarkdown(r: ContractReport): string {
  const lines = [
    `## promptvar Report: \`${r.template}\``,
    "",
    `| Status | Declared | Provided | Missing | Unused |`,
    `| :---: | ---: | ---: | ---: | ---: |`,
    `| ${r.valid ? "VALID" : "MISSING"} | ${r.declared.length} | ${r.provided.length} | ${r.missing.length} | ${r.unused.length} |`,
  ];
  if (r.missing.length > 0) {
    lines.push("", `- **Missing**: ${r.missing.map((v) => `\`${v}\``).join(", ")}`);
  }
  if (r.unused.length > 0) {
    lines.push(`- **Unused**: ${r.unused.map((v) => `\`${v}\``).join(", ")}`);
  }
  return lines.join("\n");
}
