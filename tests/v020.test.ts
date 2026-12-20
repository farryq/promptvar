import { describe, expect, it } from "vitest";
import { checkContract, createDemo, formatMarkdown } from "../src/index.js";

describe("promptvar v0.2.0", () => {
  it("formats a Markdown summary table with missing and unused variables", () => {
    const d = createDemo();
    const report = checkContract(d.template, d.vars, "demo.md");
    const md = formatMarkdown(report);
    expect(md).toContain("| Status | Declared | Provided | Missing | Unused |");
    expect(md).toContain("`constraints`");
    expect(md).toContain("`legacy_flag`");
  });
});
