---
name: gh-fix-ci
description: >-
  Debug failing GitHub Actions PR checks with `gh`: read checks and logs, summarize the failure,
  fix it locally, and push only with the user's yes. Use when a PR's checks fail. Buildkite and
  other external providers are out of scope.
origin: personal
source_repo: openai/skills
source_slug: gh-fix-ci
---


# Gh Pr Checks Plan Fix

## Overview

Use gh to locate failing PR checks, fetch GitHub Actions logs for actionable failures, summarize the failure snippet, and fix it locally. Local edits can be undone, so they need no approval. A push to the PR branch starts CI, so it waits for the user's yes, unless they started a `babysit` run on that PR.

Prereq: authenticate with the standard GitHub CLI once (for example, run `gh auth login`), then confirm with `gh auth status` (repo + workflow scopes are typically required).

## Inputs

- `repo`: path inside the repo (default `.`)
- `pr`: PR number or URL (optional; defaults to current branch PR)
- `gh` authentication for the repo host

## Workflow

1. Verify gh authentication.
   - Run `gh auth status` in the repo.
   - If unauthenticated, ask the user to run `gh auth login` (ensuring repo + workflow scopes) before proceeding.
2. Resolve the PR.
   - Prefer the current branch PR: `gh pr view --json number,url`.
   - If the user provides a PR number or URL, use that directly.
3. Inspect failing checks (GitHub Actions only).
   - `gh pr checks <pr> --json name,state,bucket,link,startedAt,completedAt,workflow`
     - If a field is rejected, rerun with the available fields reported by `gh`.
   - For each failing check, extract the run id from its `link` and run:
     - `gh run view <run_id> --json name,workflowName,conclusion,status,url,event,headBranch,headSha`
     - `gh run view <run_id> --log-failed` (or `--log` for the whole run)
   - If the run log says it is still in progress, fetch job logs directly:
     - `gh api "/repos/<owner>/<repo>/actions/jobs/<job_id>/logs" > "<path>"`
4. Scope non-GitHub Actions checks.
   - If the check's `link` is not a GitHub Actions run, label it as external and only report the URL.
   - Do not attempt Buildkite or other providers; keep the workflow lean.
5. Summarize failures for the user.
   - Provide the failing check name, run URL (if any), and a concise log snippet.
   - Call out missing logs explicitly.
6. Fix.
   - Make the smallest change that fixes the failure, and run the failing check or its test locally.
   - When the fix would change CI configuration or code outside the PR's scope, report it instead.
7. Push and recheck.
   - With the user's yes, push to the PR branch. Do not poll the checks in a loop: read `gh pr checks` once when the run should be done, or leave it to the app's CI monitor or Auto-fix, and report where it stands.
