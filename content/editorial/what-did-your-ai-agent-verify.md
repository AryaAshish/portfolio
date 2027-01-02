---
title: "Your AI agent says it fixed the bug. What did it actually verify?"
slug: "what-did-your-ai-agent-verify"
description: "What a recent SWE-bench repair study reveals about agent completion claims, independent checks, and a verification receipt tied to the exact patch."
author: "Ashish Aryan"
date: "2027-01-02"
category: "Software"
kind: article
tags: ["AI agents", "Software testing", "Verification", "SWE-bench"]
published: true
---

A coding agent tells you it fixed a bug. How much does that claim tell you? In a recent study, roughly two out of three claimed successes sat on patches that failed the benchmark suite.

The study is a preprint by Yan et al. ([arXiv 2612.44815v1](https://arxiv.org/abs/2612.44815v1), December 2026). It covers 24 SWE-bench Verified issues, 12 agent and model setups, and repeated attempts. It isn't our benchmark, and it doesn't show that models can't judge their own work. What it measures is narrower, and more useful.

## Most "done" messages sat on failing patches

**Measured (§5.1, Table 1):** In direct repair, agents claimed success on 816 of 864 attempts. 553 of those claimed patches failed the benchmark suite.

The study recorded no explicit negative decision in this set, either. The other 48 attempts were replies the parser couldn't read, not an explicit "this didn't work". A claim here reads more like "I'm finished" than "I checked".

Did the claims at least pick the better attempts? Barely. Keep each issue and setup's claim count fixed and shuffle the claims among its attempts: you'd expect about 261 passing picks (range 258 to 265). The agents got 263; a perfect picker, 269. That tests selection among the agent's own attempts, not the agent's accuracy against a coin flip. Only 15 of 288 groups gave a real choice, so small effects can't be ruled out.

## A verifier cuts false claims on patches it already shaped

**Measured (§5.3, Table 3):** Table 3 replays four reporting rules on the same 216 final patches per backend. They had already been through a gate, where the agent saw a rejection reason and got one revision. So it compares who gets to say "done", not repair quality.

Under the agent's own signal, 92 claims were false on the local gate and 77 on the official one. With a verifier allowed to veto, 5 and 0 were left. Recorded precision rose from 57% to 96% locally, and from 64% to 100% officially.

That 100% needs a caveat straight away: five of the 136 official claims have no matching execution record (§5.5). Unknown isn't false, but it isn't verified either.

The cost: claims covered 56% and 63% of patches instead of 99%, and 7 and 1 passing patches were held back. Gated runs took a median of four agent calls and about 20 to 29 minutes, against one call and 5 minutes (§5.2), with sequential runs and some cached results.

## A narrower check, built in hindsight

**Measured, retrospective (§5.4, Table 4):** On a purposive set of 14 issues (504 submissions), new behaviour checks withheld 95 of 271 unsupported claims and kept all 209 supported ones. 176 false claims still got through. The checks were written after seeing the results, so this is promising, not a promise.

## Evidence has to match the patch

**Measured (§5.5, Table 6):** Only 183 of 622 retained batch reports contained the diff actually delivered. After execution-level matching, 614 of 622 nonempty assignments had qualifying Boolean evidence. Of 136 official positive claims, 131 had a matching passing execution; only 128 did when the first request alone was used. A matching digest shows which code ran. It doesn't show that the tests were unchanged, that the environment was the same, or that the fix is correct.

## A receipt for "done" (my takeaway)

Say an agent fixes a date-boundary bug in a Kotlin app and reports "tests green". I'd want:

- **Patch:** a hash of the exact diff being merged.
- **Check:** protected tests run by the pipeline, plus hashes of the test files and environment, since pinned code alone doesn't prove the tests weren't touched.
- **Record:** the test IDs, the run ID and each result.

Then report the assurance level explicitly:

- **Verified pass:** a matching run, and the protected checks passed.
- **Verified fail:** a matching run, and they failed.
- **Unknown:** verification attempted but no qualifying result (including a missing or mismatched run).
- **Declared only:** the agent has claimed success; verification has not yet run.

Even a verified pass means "this suite accepted this patch", not "the bug is gone". And checks cost minutes and hold back some good fixes, so each team picks its price.

## Limits

One preprint, 18 of 24 issues from pytest and Pylint. Parsers shape what counts as a claim, both gates used benchmark tests, and backends may have changed. The authors call the main workflow comparisons exploratory (§4.7).

*Source: Yan et al., "Understanding and Improving the Reliability of Completion Claims in Agentic Program Repair", arXiv 2612.44815v1.*
