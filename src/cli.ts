import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { checkContract, createDemo, formatMarkdown, formatText, renderTemplate } from "./promptvar.js";

const VERSION = "0.2.0";

function printHelp(): void {
  console.log(`promptvar v${VERSION} — Prompt template variable contract checker & renderer

Usage:
  promptvar check <template> --vars-file <vars.json> [options]
  promptvar render <template> --vars-file <vars.json> [--out file] [--strict]
  promptvar --demo [options]

Options:
  --vars-file <file>   JSON object of variable values
  --var key=val        Inline variable override (repeatable)
  --out <file>         Write output to file (for render)
  --format <fmt>       Output format for check: text | json | markdown (default: text)
  --markdown           Shortcut for --format markdown
  --strict             Exit 1 on render if any placeholders are missing
  --ci                 Exit 1 if missing variables are found
  --fail-on-unused     Exit 1 if unused variables are found
  --demo               Run built-in demo check
  -h, --help           Show help
  -v, --version        Show version
`);
}

function main(): void {
  const args = process.argv.slice(2);
  let varsFile: string | undefined;
  let outFile: string | undefined;
  let format: "text" | "json" | "markdown" = "text";
  let strict = false;
  let ci = false;
  let failOnUnused = false;
  let demo = false;
  const inlineVars: Record<string, string> = {};
  const positional: string[] = [];

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "-h" || a === "--help") {
      printHelp();
      return;
    }
    if (a === "-v" || a === "--version") {
      console.log(VERSION);
      return;
    }
    if (a === "--demo") {
      demo = true;
      continue;
    }
    if (a === "--ci") {
      ci = true;
      continue;
    }
    if (a === "--strict") {
      strict = true;
      continue;
    }
    if (a === "--markdown") {
      format = "markdown";
      continue;
    }
    if (a === "--fail-on-unused") {
      failOnUnused = true;
      continue;
    }
    if (a === "--vars-file") {
      varsFile = args[++i];
      continue;
    }
    if (a === "--out") {
      outFile = args[++i];
      continue;
    }
    if (a === "--var") {
      const kv = args[++i] ?? "";
      const eq = kv.indexOf("=");
      if (eq > 0) inlineVars[kv.slice(0, eq)] = kv.slice(eq + 1);
      continue;
    }
    if (a === "--format") {
      const next = args[++i];
      if (next !== "text" && next !== "json" && next !== "markdown") {
        console.error(`Error: invalid --format "${next}". Use text, json, or markdown.`);
        process.exit(2);
      }
      format = next;
      continue;
    }
    if (a.startsWith("-")) {
      console.error(`Error: unknown option "${a}". Use --help for usage.`);
      process.exit(2);
    }
    positional.push(a);
  }

  let template = "";
  let label = "demo.prompt.md";
  let vars: Record<string, unknown> = {};
  const mode = positional[0] === "render" ? "render" : "check";

  if (demo) {
    const d = createDemo();
    template = d.template;
    vars = { ...d.vars, ...inlineVars };
  } else {
    const tplPath = positional[0] === "check" || positional[0] === "render" ? positional[1] : positional[0];
    if (!tplPath) {
      printHelp();
      process.exit(2);
    }
    label = tplPath;
    try {
      template = readFileSync(resolve(tplPath), "utf8");
      if (varsFile) {
        const parsed = JSON.parse(readFileSync(resolve(varsFile), "utf8"));
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          throw new Error("--vars-file must contain a JSON object.");
        }
        vars = { ...(parsed as Record<string, unknown>), ...inlineVars };
      } else {
        vars = { ...inlineVars };
      }
    } catch (err) {
      console.error(`Error: ${(err as Error).message}`);
      process.exit(2);
    }
  }

  if (mode === "render") {
    if (strict) {
      const check = checkContract(template, vars, label);
      if (check.missing.length > 0) {
        console.error(`Error: missing variables for strict render: ${check.missing.join(", ")}`);
        process.exit(1);
      }
    }
    const rendered = renderTemplate(template, vars);
    if (outFile) writeFileSync(resolve(outFile), rendered, "utf8");
    else console.log(rendered);
    return;
  }

  const report = checkContract(template, vars, label);
  console.log(
    format === "json"
      ? JSON.stringify(report, null, 2)
      : format === "markdown"
        ? formatMarkdown(report)
        : formatText(report)
  );

  if ((ci && report.missing.length > 0) || (failOnUnused && report.unused.length > 0)) {
    process.exit(1);
  }
}

main();
