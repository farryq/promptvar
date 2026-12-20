# @farryq/promptvar

[![npm version](https://img.shields.io/npm/v/@farryq/promptvar.svg)](https://www.npmjs.com/package/@farryq/promptvar)
[![CI](https://github.com/farryq/promptvar/actions/workflows/ci.yml/badge.svg)](https://github.com/farryq/promptvar/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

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

## Related Tools

- [`@farryq/promptpack`](https://github.com/farryq/promptpack) — Deterministic prompt bundle compiler & SHA-256 lock
- [`@farryq/promptdiff`](https://github.com/farryq/promptdiff) — Semantic prompt template diff & guardrail checker
- [`@farryq/promptlint`](https://github.com/farryq/promptlint) — Static analyzer for LLM prompt templates

## License

MIT © farryq
