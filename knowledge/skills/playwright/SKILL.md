---
name: playwright
description: >-
  Write and run committed Playwright regression tests, existing suites, CI browser gates and
  traces for reproducible failures. Use for Playwright test files only; route ordinary browsing,
  scraping, forms, screenshots and localhost QA to agent-browser.
origin: personal
source_repo: openai/skills
source_slug: playwright
---


# Playwright CLI Skill

Use Playwright as the regression ratchet: codified tests, CI gates, and reproducible traces. Prefer [[agent-browser]] for interactive agent browser work such as browsing, scraping, filling forms, screenshots, visual checks, and localhost QA.

If this skill triggers because the user said "use Playwright" for generic browsing, first check whether they asked for committed test files. If not, use `agent-browser` and explain that Playwright is reserved for durable tests.

## Prerequisite

Check that `npx` is available with `command -v npx`. If it is missing, ask the user to install Node.js and npm.

## Playwright CLI

The examples below call `playwright-cli`. Without a global install (`npm install -g @playwright/cli@latest`), run it as `npx --package @playwright/cli playwright-cli`. Prefer whatever the repository already standardizes on.

Use the CLI when you are running an existing suite or collecting a reproducible trace:

```bash
playwright-cli open https://playwright.dev --headed
playwright-cli snapshot
playwright-cli click e15
playwright-cli type "Playwright"
playwright-cli press Enter
playwright-cli screenshot
```

## Core workflow

1. Identify the repo's Playwright config or existing suite.
2. Run the smallest relevant test or reproduce with a trace.
3. If the issue was discovered through agent-browser, convert the behavior into a stable assertion.
4. Keep screenshots/traces only when they are useful review artifacts.

Minimal existing-suite loop:

```bash
npx playwright test --list
npx playwright test path/to/spec.ts --trace on
```

## When to snapshot again

Snapshot again after:

- navigation
- clicking elements that change the UI substantially
- opening/closing modals or menus
- tab switches

Refs can go stale. When a command fails due to a missing ref, snapshot again.

## Recommended patterns

### Convert an agent-browser finding into a test

```bash
npx playwright codegen http://localhost:3000
npx playwright test path/to/new.spec.ts --trace on
```

### Debug a UI flow with traces

```bash
playwright-cli open https://example.com --headed
playwright-cli tracing-start
# ...interactions...
playwright-cli tracing-stop
```

### Multi-tab work

```bash
playwright-cli tab-new https://example.com
playwright-cli tab-list
playwright-cli tab-select 0
playwright-cli snapshot
```

## Guardrails

- Do not use this skill for ad-hoc browsing, scraping, form fills, screenshots, or local UI QA. Use `agent-browser`.
- Do not add Playwright tests for speculative behavior. Add them when a user-facing behavior should gate every PR.
- Prefer existing repo scripts/config over standalone CLI commands.
- Use `--headed` or `--trace on` when reproducibility matters.
- When capturing artifacts in this repo, use `output/playwright/` and avoid introducing new top-level artifact folders.

## Measurement traps

- `context.route` or `page.route` turns off the HTTP cache for as long as a route is active, so cache, repeat-view and speed numbers taken with routing on are wrong. Block files through CDP `Network.setBlockedURLs` instead.
- Any DevTools or CDP session disables Chromium prerendering (`PrerenderingDisabledByDevTools`), so a run with a CDP session attached cannot prove speculation rules work.
- Playwright launches Chromium with `--disable-back-forward-cache`. To test the back/forward cache, drop that flag with `ignoreDefaultArgs`.
