---
name: recent-code-bugfix
description: >-
  Find and fix a bug the current author introduced in this directory within the last week, with a
  root cause that maps to their own changes. Use when the prompt is empty, or when asked for a
  proactive bugfix or to triage issues from recent commits.
origin: personal
source_slug: recent-code-bugfix
---

# Recent Code Bugfix

Find one bug the current author introduced in this directory in the last week, fix it minimally, and verify the fix. Assume the code is local.

## Scope

- The author is `git config user.name` / `user.email`. If unset, use the current user's name from the environment or ask once.
- `git log --since=1.week --author=<author>` lists the commits and files in scope. With an empty prompt, use this default scope without asking.

## What qualifies

The root cause must trace directly to the author's own recent edits, not to unrelated legacy issues. If you find only unrelated failures, stop and report that no qualifying bug was found.

Useful evidence: lint diagnostics on the changed files (ReadLints in Cursor, or the project's lint command), local test or CI logs, and, when nothing has failed yet, the smallest test, lint or repro that exercises the edited files.

## Fix

Change only the files the fix needs, following the project's conventions (its `AGENTS.md`, `CLAUDE.md` or `.cursor/rules/`). Add no extra defensive checks or unrelated refactors.

## Verify

Rerun the smallest check that showed the failure (targeted test, file lint or repro). If it cannot run, state what would be run and why it was not.

## Report

- **Root cause**: the bug, the commit and file that introduced it, and how it ties to the author's recent changes
- **Fix**: what changed and why
- **Verification**: what ran and its result
