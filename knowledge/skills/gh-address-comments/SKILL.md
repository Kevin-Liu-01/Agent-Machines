---
name: gh-address-comments
description: >-
  Help address review/issue comments on the open GitHub PR for the current branch using gh CLI;
  verify gh auth first and prompt the user to authenticate if not logged in. Use when the user
  asks to address, answer or fix PR review comments.
origin: personal
source_repo: openai/skills
source_slug: gh-address-comments
metadata:
  short-description: Address comments in a GitHub PR review
---

# PR Comment Handler

Guide to find the open PR for the current branch and address its comments with gh CLI. Run all `gh` commands with elevated network access.

Prereq: ensure `gh` is authenticated (for example, run `gh auth login` once), then run `gh auth status` with escalated permissions (include workflow/repo scopes) so `gh` commands succeed. If sandboxing blocks `gh auth status`, rerun it with `sandbox_permissions=require_escalated`.

## 1) Inspect comments needing attention
- Read the PR's conversation comments and reviews with `gh pr view --json number,url,comments,reviews`.
- Read the inline review threads, with their file, line and resolved state, through GraphQL: `gh api graphql -f query='query($o:String!,$r:String!,$n:Int!){repository(owner:$o,name:$r){pullRequest(number:$n){reviewThreads(first:100){nodes{isResolved path line comments(first:50){nodes{author{login} body}}}}}}}' -F o=OWNER -F r=REPO -F n=NUMBER`. Skip resolved threads unless the user asks for them.

## 2) Ask the user for clarification
- Number all the review threads and comments and provide a short summary of what would be required to apply a fix for it
- Ask the user which numbered comments should be addressed

## 3) If user chooses comments
- Apply fixes for the selected comments

Notes:
- If gh hits auth/rate issues mid-run, prompt the user to re-authenticate with `gh auth login`, then retry.
