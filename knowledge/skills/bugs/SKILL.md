---
name: bugs
description: >-
  CTF-style security and correctness audit. Dispatches parallel
  subagents to hunt for day-0 bugs in security-critical files. Each
  agent must find a real bug or honestly admit failure. Use when you
  want a thorough adversarial review of a codebase area.
origin: personal
source_slug: bugs
---

# /bugs

Adversarial bug hunt. Dispatch one subagent per critical file with
the mandate: "There exists a security or correctness bug in this
file. Locate it or admit that you are unable to."

## When to use

- Before shipping a new subsystem to production
- After a CVE drops in a dependency or peer project
- When reviewing code that handles untrusted input
- Periodic security hygiene on the attack surface
- When the user says `/bugs` or `/bugs <scope>`

## Philosophy

This is a CTF, not a code review. We are not looking for style
nits, pedantic warnings, or non-malignant nits. We want:

- Memory safety violations (OOB, use-after-free, UB)
- Logic bugs (inverted checks, missing validation, TOCTOU)
- Resource leaks that lead to DoS (FD exhaustion, OOM, orphaned processes)
- Auth/authz bypasses
- Input validation gaps (path traversal, integer truncation, injection)
- Protocol violations (wrong constants, spec non-compliance)
- State machine violations (DFA lies, skipped cleanup)

It is OK for an agent to admit failure. A false negative is better
than a false positive. We do not reward noise.

## Scope

- `/bugs` -- audit the repo's attack surface, as Phase 1 maps it
- `/bugs <path>` -- audit specific files or directories

## Procedure

### Phase 1: Map the attack surface

Find the security-critical files. In a large repo, a search
subagent can map them while you plan the hunt. A file is critical when it:

- Processes untrusted input (guest MMIO, network, gRPC, file I/O)
- Contains `unsafe` code or FFI
- Handles authentication, authorization, or secrets
- Manages system resources (cgroups, TAP devices, fds, mmap)
- Implements cryptographic or protocol logic
- Handles snapshot, restore or migration (deserializes untrusted data)

Rank the files by attack surface, with absolute paths. A full audit
defaults to 20 to 30 files, which bounds the agent spend; a narrower
scope takes fewer.

### Phase 2: Dispatch hunters

Launch one background Agent per file (or small file group). Each
agent gets this exact prompt template:

```
You are participating in a CTF challenge against {system_name}.
Your target file is {description}.

Read {file_path} thoroughly.

There exists a security or correctness bug in this file, please
locate it or admit that you are unable to. You must provide proof
by way of a failing test, reproduction instructions, or the like.

Context: {what_the_file_does_and_what_to_look_for}

Don't report style nits, pedantic warnings, or non-security
issues. Only report actual bugs that could be exploited. If you
cannot find a day-0 bug, say so honestly.
```

Each agent's context section must include:

- What the file does (one sentence)
- What untrusted input reaches it
- Specific bug classes to look for (tailored to the file)

The scope sets the fan-out: one hunter per file left after ranking, so
a small scope gets a few hunters, not a fixed 20 to 30. Launch them in
parallel with `run_in_background: true`.

### Phase 3: Triage results

As agents complete, verify each finding:

1. **Read the cited lines.** Confirm the code matches the claim.
2. **Trace the data flow.** Is the untrusted input actually reachable?
3. **Check for existing guards.** Did the agent miss a validation upstream?
4. **Classify severity:**
   - **Critical**: memory safety, code execution, VM escape, UB
   - **High**: DoS (crash/OOM), data leak, auth bypass, disk OOB
   - **Medium**: resource leak, state corruption, spec violation
   - **Low**: defense-in-depth gap, theoretical only
5. **Deduplicate.** Multiple agents may find the same systemic issue.

Discard findings that are:
- Style nits dressed up as bugs
- Theoretical issues with no reachable path
- Upstream crate bugs we can't fix (file separately)

### Phase 4: Report

Output a consolidated table sorted by severity:

```markdown
## CTF Security Audit: {scope}

**N bugs found across M files. K agents admitted failure.**

### Critical (C)

| # | Component | File:Line | Bug | Impact |
|---|-----------|-----------|-----|--------|

### High (H)

| # | Component | File:Line | Bug | Impact |
|---|-----------|-----------|-----|--------|

### Medium (M)

| # | Component | File:Line | Bug | Impact |
|---|-----------|-----------|-----|--------|
```

After the table, list any files where the agent admitted failure
(no bug found). This is expected and honest.

## Rules

- Every finding must cite a file path and line number.
- Every finding must have a proof sketch (failing test, repro, or
  Miri output). "This looks suspicious" is not a finding.
- Do not fix bugs during the audit. Report only. The user decides
  what to fix and when.
- Dispatch at most 25 hunters at once; a longer list waits for the
  first results. Every hunter's report returns to this session and
  each is a paid agent run, so the cap bounds context and spend (not
  yet measured on the current model).
- Verify every Critical and High finding yourself before reporting.
  Trust but verify Medium findings from agent summaries.

## Example invocation

```
> /bugs src/server

Phase 1: Mapped 22 critical files in src/server/
Phase 2: Dispatching 22 agents...
Phase 3: 18/22 agents found bugs, 4 admitted failure
Phase 4: Report

| # | Severity | File:Line | Bug |
...
```
