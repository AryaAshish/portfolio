---
title: "Why isn't my AGENTS.md loading? A Codex and Claude Code checklist"
slug: "why-agents-md-is-not-loading"
description: "A practical way to debug missing, conflicting or duplicated project instructions when using Codex and Claude Code together."
author: "Ashish Aryan"
date: "2026-12-30"
category: "Software"
kind: article
tags: ["AI agents", "Developer tools", "AGENTS.md", "Claude Code", "Codex"]
published: true
---

The problem with writing instructions for a coding agent is not always what we write. Sometimes the agent never receives them.

If your `AGENTS.md` seems to be ignored, check the agent's version, working directory, instruction-file precedence and loaded context before rewriting the instructions or switching models. Codex and Claude Code do not necessarily discover the same files in the same way.

## 1. Is the file in the agent's search path?

Take a small monorepo:

```text
repo/
  AGENTS.md
  services/
    billing/
      AGENTS.md
    search/
      AGENTS.md
```

The root file might describe how to build the repository. The billing file might specify how to run billing tests. Those are different scopes.

For Codex, the documented startup search begins with user-level guidance, then moves from the repository root towards the directory where the agent starts. Within a directory, `AGENTS.override.md` takes precedence over `AGENTS.md`. The default combined document budget is 32 KiB. See the [Codex instruction discovery guide](https://learn.chatgpt.com/docs/agent-configuration/agents-md).

Start a fresh session in the intended subdirectory when diagnosing scope. If billing and search have different build commands, do not assume they are both in context just because both are committed.

## 2. Check Claude Code's version and instruction mode

Direct `AGENTS.md` support in Claude Code requires v2.1.277 or later, according to its [memory documentation](https://code.claude.com/docs/en/memory#agents-md). The default mode prefers applicable project `CLAUDE.md` or `CLAUDE.local.md` files over `AGENTS.md`. A file in an ancestor directory can therefore change what gets loaded.

Check `claude --version` and the Project instructions option in `/config`. Claude Code supports a mode named `claude-md-and-agents-md` that reads both file types. If you intentionally use the mode that only reads `CLAUDE.md`, keep a deliberate import instead of assuming the other file is discovered.

These are version-specific behaviors, checked against the published documentation on December 30, 2026. Do not assume every client or older release behaves identically.

## 3. Maintain one source of truth

When two agent tools need the same instruction, I would avoid maintaining two independent copies. They will eventually disagree.

A simple layout is:

```text
AGENTS.md          # Shared repo-level instructions
CLAUDE.md          # Claude-specific additions, if necessary
```

If your Claude Code setup requires an import, its documentation supports putting the following in `CLAUDE.md`:

```markdown
@AGENTS.md

## Claude-specific workflow
Use the planning workflow for changes that span multiple modules.
```

Check whether direct loading and the compatibility import are both necessary in your installed version. Developer reports describe both [duplicate instruction content](https://github.com/anthropics/claude-code/issues/102369) and [unexpected directory fallback behavior](https://github.com/anthropics/claude-code/issues/102064). These are reported cases, not a claim that every current version reproduces them.

## 4. Verify discovery separately from adherence

Before asking the agent to fix a code problem, ask it to identify the project instructions that are active. For Codex, the official guide describes inspection through session logs and starting from the intended directory. For Claude Code, use `/memory` to list loaded instruction files; some early versions did not display directly discovered AGENTS.md there.

A harmless instruction such as a unique test-command name in a disposable sample repository is a useful diagnostic. Start a fresh session and ask which test command applies. Then compare the response with the actual loaded-file listing or session log. A correct model summary is not, on its own, proof that the agent will obey the rule during a long task.

## 5. Keep instructions small, and enforce what matters

A guidance file is not a security boundary. If a change must never bypass authorization, use an independently checked test or a deterministic policy gate. If packages must not import each other, enforce that with a dependency rule.

There is also empirical reason to keep guidance focused. A [2026 study of repository context files](https://arxiv.org/abs/2602.11988v3) reported that they did not generally increase solve rates across the evaluated configurations, while average inference cost rose by more than 20%. That does not mean instructions are useless; it means adding background is not automatically an improvement.

I would keep the common file short: build commands, testing entry points, genuine repository-specific conventions, important invariants and pointers to authoritative specifications. Put the rest where the agent can discover it when needed.

The question is not how many rules an agent can see. It is whether it sees the right rules, and whether the system can reject a change that violates them.

For a related discussion of what CI actually proves, see [Who tests the tests?](https://musafir.codes/blog/who-tests-the-tests).
