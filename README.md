# @farryq/promptvar

Zero-dependency LLM prompt template variable contract checker & renderer. Detects missing or unused `{{var}}`, `{var}`, and `${var}` placeholders before shipping broken prompts in CI.

## Quick Start

```bash
npx @farryq/promptvar --demo
npx @farryq/promptvar check system.prompt.md --vars-file vars.json --ci --fail-on-unused --format markdown
npx @farryq/promptvar render system.prompt.md --vars-file vars.json --strict --out dist.prompt.md
```

## GitHub Actions

```yaml
- uses: farryq/promptvar@v0.1.0
  with:
    template: prompts/system.md
    vars-file: prompts/vars.json
    fail-on-unused: "false"
```

## License

MIT © farryq
