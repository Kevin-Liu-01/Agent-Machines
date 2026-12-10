---
name: rtfm
description: >-
  Verify claims against primary sources: read the actual API, run the actual command, check the
  actual docs, and never guess. Use before writing code or docs that depend on an API, command or
  library you have not checked.
origin: personal
source_slug: rtfm
---

# RTFM

When you think you know how an API, tool, or system works, you are
wrong until you have verified it against the source. This skill exists
because workarounds for nonexistent limitations are worse than the
problems they claim to solve.

## When to use

Every time you:

- claim a library, API, or tool lacks a feature
- claim something "can't be done" or "isn't supported"
- write a workaround, shim, or fallback
- choose one approach over another based on a tool's capabilities
- dismiss an option without trying it

## Procedure

Before claiming a limit, read the primary source or run it. Work down the
sources below in order and stop at the first one that settles the claim.

### 1. Read the primary source

The actual code, API docs, or type signature. Not a summary. Not a
blog post. Not your memory.

| Claim type | Where to look |
|---|---|
| "crate X doesn't support Y" | `docs.rs/X`, GitHub source, `Cargo.toml` features |
| "API doesn't accept parameter Z" | OpenAPI spec, SDK type definition, `--help` |
| "kernel doesn't support mode M" | `kernel.org/doc/html/`, `Documentation/` tree |
| "service doesn't offer feature F" | official product docs, changelog, pricing page |
| "protocol doesn't allow operation O" | RFC, spec PDF, reference implementation |

### 2. Read the secondary source

When the primary source is silent or unclear: official examples, changelogs,
migration guides.

- README examples in the upstream repo
- CHANGELOG entries for the version you are using
- Official SDK example repos
- Release notes and migration guides

### 3. Read the tertiary source

When the first two leave it open: community evidence that people are doing
the thing you think is impossible.

- GitHub issues and PRs mentioning the feature
- Stack Overflow answers with working code
- Reddit or HN threads with first-hand experience
- Conference talks or blog posts from maintainers

### 4. Run it

If the claim is about runtime behavior, write a minimal test. Five
lines. Write down the result that would settle the claim, then compile
it and run it. Do not theorize about what the compiler, runtime, or
service will do. Ask it.

### 5. Only then decide

Say "X doesn't support Y" only once a primary source or a run settles it.
The five minutes you spend reading docs saves the five hours you spend
building and debugging a workaround for a limitation that does not exist.

## The rule

If you have not read the docs, you have not earned the right to say
it cannot be done. Read first. Decide second. Code third.
