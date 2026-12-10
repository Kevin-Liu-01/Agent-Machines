---
name: babysit
description: >-
  Keep a PR merge-ready by triaging comments, resolving clear conflicts, and fixing CI in a loop.
  Use when the user asks to babysit, watch or land a PR.
origin: personal
source_slug: babysit
source_repo: cursor/skills-cursor
---
# Babysit PR

Get one named pull request to merge-ready: conflicts resolved, review comments
answered, CI green.

## Push scope

Asking to babysit a named PR is the user's approval to push fixes to that PR's
branch, and only that branch, for this run. Never push to main or any other
branch, never force-push, and never merge: the user merges. Anything else that
publishes, such as a new PR, a release or a deploy, still needs their yes.

## The loop

- **Conflicts:** resolve them, keeping the intent of both the branch and the
  base. If the two intents conflict, abort the merge and ask.
- **Comments:** fetch unresolved threads only, and read each comment's body and
  location rather than the whole payload. Act on valid change requests and bug
  reports, Bugbot's included once you have checked them, and say so when you
  disagree or are unsure.
- **CI:** fix failures this PR's changes cause. Don't edit CI checks or
  workflows to make a failure pass, and don't make unrelated changes; report
  those instead. When a blocking failure looks unrelated, check whether the
  branch is behind its base, since another PR may have fixed it, and merge the
  base in.

Push each scoped fix and watch CI again. Stop when the PR is mergeable, green
and every comment has an answer.
