---
name: web-design-guidelines
description: >-
  Audit UI code against Vercel's Web Interface Guidelines for design and accessibility. Use when
  reviewing UI code or when the user says "check design", "review my UI", "UI review",
  "accessibility audit" or "web guidelines".
origin: personal
source_repo: vercel-labs/agent-skills
source_slug: web-design-guidelines
---

# Web Interface Guidelines

Review files for compliance with Vercel's Web Interface Guidelines.

## Guidelines Source

Fetch fresh guidelines before each review:

```
https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md
```

Use WebFetch to retrieve the latest rules. The fetched content contains all rules and output format instructions.

Source snapshot checked 2026-07-06: `vercel-labs/agent-skills` `main` at `f8a72b9603728bb92a217a879b7e62e43ad76c81`. Do not import a duplicate upstream skill unless this local owner stops matching the canonical guideline workflow.

## Usage

When a user provides a file or pattern argument:

1. Fetch guidelines from the source URL above
2. Read the specified files
3. Apply all rules from the fetched guidelines
4. Output findings in the format the guidelines specify (terse `file:line`)

If no files are specified, review the UI files changed on the current branch and name them.

## When to Apply

- After writing or editing React/TSX components
- During UI code review
- When checking accessibility compliance
- When auditing design system implementation
- Before submitting PRs that touch UI code

## Related Skills

- `vercel-react-best-practices` — Performance optimization rules
- `frontend-design` — Distinctive frontend aesthetics
- `seo-audit` — SEO compliance checking

<!-- folded-skills:auto:start -->
## Folded Skill References

These former standalone skills are bundled here as references. Load only the one that matches the user's exact product, framework or failure mode, from `references/skills/<slug>/SKILL.md`. Where a reference disagrees with this skill, this skill wins.

- `claude-web-design-guidelines`: Review UI code for Web Interface Guidelines compliance.
<!-- folded-skills:auto:end -->
