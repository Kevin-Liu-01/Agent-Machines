---
name: yeet
description: "Use only when the user explicitly asks to stage, commit, push, and open a GitHub pull request in one flow using the GitHub CLI (`gh`)."
origin: personal
source_repo: openai/skills
source_slug: yeet
---

## Prerequisites

- Require GitHub CLI `gh`. Check `gh --version`. If missing, ask the user to install `gh` and stop.
- Require authenticated `gh` session. Run `gh auth status`. If not authenticated, ask the user to run `gh auth login` (and re-run `gh auth status`) before continuing.

## Naming conventions

- Branch: `<username>/{description}` when starting from main/master/default.
- Commit: `{description}` (terse).
- PR title: `{description}` summarizing the full diff.

## Workflow

- If on main/master/default, create a branch with `git switch -c "<username>/{description}"`.
- Otherwise stay on the current branch.
- Read `git status -sb`, then stage the changed files by explicit path (`git add <paths>`) and check `git diff --cached --stat` before committing.
- Commit tersely with the description: `git commit -m "{description}"`
- Run checks if not already. If checks fail due to missing deps/tools, install dependencies and rerun once.
- Push with tracking: `git push -u origin $(git branch --show-current)`
- If GitHub refuses the push for a missing `workflow` scope, the branch changes a file under `.github/workflows/`. Stop and tell the user; `gh auth refresh -s workflow` is theirs to run, since it changes their token.
- Open a PR and edit title/body to reflect the description and the deltas: `GH_PROMPT_DISABLED=1 GIT_TERMINAL_PROMPT=0 gh pr create --draft --fill --head $(git branch --show-current)`
- Write the PR description to a temp file with real newlines (e.g. a pr-body.md heredoc) and apply it with `gh pr edit --body-file pr-body.md` to avoid \\n-escaped markdown.
- PR description (markdown) must be detailed prose covering the issue, the cause and effect on users, the root cause, the fix, and any tests or checks used to validate.
