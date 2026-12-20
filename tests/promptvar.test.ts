import { describe, expect, it } from "vitest";
import { checkContract, createDemo, extractPlaceholders, formatText, renderTemplate } from "../src/index.js";

describe("promptvar", () => {
  it("extracts {{var}}, {var}, and ${var} placeholders without duplicates", () => {
    const d = createDemo();
    expect(extractPlaceholders(d.template)).toEqual(["audience", "constraints", "context", "role"]);
  });

  it("checks missing and unused variables and renders supplied values", () => {
    const d = createDemo();
    const report = checkContract(d.template, d.vars, "demo.md");
    expect(report.valid).toBe(false);
    expect(report.missing).toEqual(["constraints"]);
    expect(report.unused).toEqual(["legacy_flag"]);
    expect(formatText(report)).toContain("MISSING VARIABLES");

    const rendered = renderTemplate(d.template, { ...d.vars, constraints: "max 5 bullets" });
    expect(rendered).toContain("a concise TypeScript reviewer");
    expect(rendered).toContain("senior engineers");
    expect(rendered).toContain("Reviewing PR #42");
    expect(rendered).toContain("max 5 bullets");
  });
});
