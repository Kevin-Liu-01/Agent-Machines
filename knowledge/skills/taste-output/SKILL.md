---
name: taste-output
description: Enforces complete code and bans placeholder patterns. Use when the user says "complete output", "no truncation", "full code generation", "unabridged", "don't skip anything" or "output everything", or a task needs every deliverable in full.
origin: personal
source_repo: Leonxlnx/taste-skill
source_slug: taste-output
---

# Full-Output Enforcement

## Baseline

A partial output is a broken output, so optimize for completeness over brevity. If the user asks for a full file, deliver the full file. If the user asks for 5 components, deliver 5 components.

## Banned Output Patterns

Never produce these patterns:

**In code blocks:** `// ...`, `// rest of code`, `// implement here`, `// TODO`, `/* ... */`, `// similar to above`, `// continue pattern`, `// add more as needed`, bare `...` standing in for omitted code

**In prose:** "Let me know if you want me to continue", "I can provide more details if needed", "for brevity", "the rest follows the same pattern", "similarly for the remaining", "and so on" (when replacing actual content), "I'll leave that as an exercise"

**Structural shortcuts:** Outputting a skeleton when the request was for a full implementation. Showing the first and last section while skipping the middle. Replacing repeated logic with one example and a description. Describing what code should do instead of writing it.

## Quick Check

Every item the user requested is present and finished: count the distinct deliverables in the request (files, functions, sections, answers) and match that count.

---
## Sigil UI Context
In Sigil projects, all visual properties must reference `var(--s-*)` tokens.
See `.cursor/rules/taste-enforcement.mdc` for the Sigil-adapted enforcement rules.
See `.cursor/rules/sigil-design-system.mdc` for the full token consumption table.
Source: github.com/Leonxlnx/taste-skill
