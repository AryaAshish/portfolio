---
title: "When AI agents write the code, what should your codebase do differently?"
slug: "agent-codebase-conventions"
description: "How coding agents change the engineering case for discoverable intent, enforced boundaries and measuring accepted changes, grounded in current research."
author: "Ashish Aryan"
date: "2027-01-02"
category: "Software"
kind: article
tags: ["AI agents", "Software engineering", "System design", "Code review", "Agent evaluation"]
published: true
---

"Agents are just fast junior developers. Keep the code clean and you're done."

Mostly, yes. What makes a codebase good for people usually makes it good for agents too. Three things need more deliberate work once agents write a real share of the changes: **making intent discoverable**, **enforcing boundaries** rather than describing them, and **measuring whether changes are accepted and hold up** rather than how much was produced.

Each claim below is labelled **measured** (a study reports a number), **reported** (a company describes its own system, with no comparison) or **conceptual** (an argument or hypothesis). The Kotlin examples are illustrative, not compiled. The companion Python example has four passing arithmetic tests over synthetic data.

## What the evidence says, briefly

| Claim | What the evidence shows | Type |
|---|---|---|
| A big context file helps agents | Across four agent setups, generated context files gave no significant success gain and raised cost by 20% (SWE-bench Lite) and 23% (CTXbench). Developer-written files scored 2.4% higher than no file, which wasn't significant. | Measured |
| Agents ignore written rules | The same study found context-file instructions were well followed. | Measured |
| Injected code structure helps | Localization improved (Func@5 +2.2 pp on Lite, +1.2 pp on Verified) for about 9–10% more input tokens. On the 80 Verified instances where localization differed, repair went from 38 to 48. | Measured, one agent |
| Agents can pick the right refactoring | GPT-5.2's mean alignment score with the human refactoring was 69.6% when told what to change and 7.9% when given only the area. Separately, tests passed in 76% and 87% of runs. | Measured |
| AI makes developers faster | In METR's 2025 randomized study, tasks took 19% longer with AI. Its 2026 update isn't conclusive. | Measured |

## 1. Make intent discoverable

**Evidence:** [Gloaguen et al.](https://arxiv.org/abs/2602.11988v3) tested Claude Code, Codex (two models) and Qwen Code on SWE-bench Lite and on CTXbench, 138 tasks from 12 repositories that already had context files.
- **Generated files:** no significant success gain, more steps, and 20% and 23% higher cost.
- **Overviews:** repository overviews didn't help.
- **Unusual practices:** files were useful for specifying non-standard practices.

**Reported:** [OpenAI](https://openai.com/index/harness-engineering/) keeps a roughly 100-line AGENTS.md as a map into versioned docs. [Stripe](https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2) attaches rule files scoped to directories and file patterns as the agent moves through the code, rather than loading global rules.

So write down only what the agent wouldn't guess, and put it next to the code it governs:

```markdown
<!-- payments/AGENTS.md (illustrative) -->
# Rules for payments/ that aren't obvious from the code
- Money is Long paise, never Double. Use the Paise type.
- A refund's RequestId comes from the caller. Never generate one inside a handler.
- Provider calls go through RefundOutbox, never ProviderClient directly.
- Before finishing: ./gradlew :payments:check
```

Then move what you can from prose into the signature, where it's read on every call:

```kotlin
// Before
fun refund(orderId: String, amount: Long): Boolean   // paise! caller's request id!

// After (illustrative)
fun refund(order: OrderId, amount: Paise, requestId: RequestId): RefundResult
```

**Limit:** types make intent easier to find. They don't enforce it, since `Paise(rupees)` still compiles.

**Evidence on structure:** [Lin et al.](https://arxiv.org/abs/2606.26979v2) wrote call and inheritance links into code comments for one agent (Codex with GPT-5.1-codex).
- **Localization:** Func@5 rose 2.2 points on SWE-bench Lite and 1.2 on Verified, for about 9 to 10% more input tokens.
- **Repair:** in a controlled test on the 80 Verified instances where the two setups localized differently, the same repair agent fixed 48 instead of 38. That's +12.5 points conditional on localization differing.
- **Projection:** the paper projects about +2 points across all 500 instances. That's an extrapolation, not a measurement on every task.

## 2. Enforce boundaries, don't describe them

A folder called `refunds/` is a convention. A Gradle module with `internal` classes is a boundary the compiler checks. This is [Parnas's (1972)](https://doi.org/10.1145/361598.361623) idea: each module hides a decision that's hard or likely to change.

```kotlin
// Gradle module :refunds (illustrative)
interface RefundService { fun refund(order: OrderId, amount: Paise, requestId: RequestId): RefundResult }
fun refundService(db: Database, outbox: RefundOutbox): RefundService = DefaultRefundService(db, outbox)

internal class DefaultRefundService(private val db: Database, private val outbox: RefundOutbox) : RefundService { /* ... */ }
internal class RefundPolicy { /* the rule most likely to change */ }
```

For rules that cross modules, use a test whose failure message tells the agent what to do. OpenAI reports writing fix instructions into its custom lint errors:

```kotlin
// Illustrative, ArchUnit
noClasses().that().resideInAPackage("..routes..")
    .should().dependOnClassesThat().resideInAPackage("..repository..")
    .because("Routes must call a *Service, which owns authorization and transactions. " +
             "Fix: inject the matching Service and call it instead.")
    .check(ClassFileImporter().importPackages("com.example.app"))
```

Agents follow written instructions well in the study above, so the case for enforcing rules isn't disobedience. It's volume. OpenAI reports that agent throughput exceeds human review capacity. A rule that fails a test doesn't depend on a reviewer noticing. **(Reported / conceptual)**

Boundaries also apply to what the agent can touch while it works. Stripe reports running unattended agents in isolated devboxes, in a QA environment with no real user data, production services or arbitrary network egress. A small default subset of its nearly 500 internal tools is enabled. **(Reported)**

**Who draws the boundaries:** [CodeTaste](https://arxiv.org/abs/2603.04177v2) measured 100 real refactorings across 87 repositories and five model setups. For GPT-5.2:

| Setting | Tests passed (Pass) | Mean alignment score with the human refactoring (A) |
|---|---|---|
| Told exactly what to change | 76.0% | 69.6% |
| Given only the area to change | 87.0% | 7.9% |
| Proposed a plan first, then implemented | 87.0% | 15.1% |
| Best of several plans, chosen by an oracle | 81.0% | 20.6% |

Pass stayed high even where alignment was low. A is a composite score averaged over instances, not the share of cases that matched, and it measures agreement with what the human developers chose. It isn't a measure of architectural ability, and it doesn't show the other refactorings were worse. What it does suggest is that if you want a particular shape, you should write it down. A short decision record naming the boundary, the invariant and what's out of scope gives the agent something to implement against. **(Measured; the recommendation is conceptual)**

## 3. Measure acceptance, not output

**Evidence:**
- **METR 2025:** in its [randomized study](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/), 16 experienced developers took 19% longer on 246 tasks with AI. Afterwards they believed they had been about 20% faster.
- **METR 2026:** the [update](https://metr.org/blog/2026-02-24-uplift-update/) reports speedup estimates whose intervals all include zero, and METR calls the data unreliable because of selection effects.
- **DORA 2025:** the [survey](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report) of nearly 5,000 professionals associates AI adoption with higher throughput and lower delivery stability.

Lines and tokens don't tell you whether a change was worth making. Count these instead:
- **Accepted changes:** unique changes that passed the frozen tests and were merged. A retried attempt that re-merges the same change still counts once.
- **Cost per accepted change:** the cost of all attempts, failed ones included, divided by accepted changes.
- **Rework rate:** the share of mature changes that were reverted or fixed within 30 days. A change is mature once it was accepted at least 30 days before you measure. Report younger changes as censored rather than counting them as clean.

The companion example implements these definitions with a small synthetic fixture. It checks the arithmetic, not real-world effectiveness. I made the end-to-end argument before in [A faster lookup doesn't prove a faster agent](https://musafir.codes/blog/a-faster-lookup-doesnt-prove-a-faster-agent).

## How one of these could be tested

None of this is new, and I'm not claiming it is. To test one convention:
- **Pairing:** run the same tasks, agent, model, budget and stop rule with the convention on and off, in random order, with fresh contexts and several seeds.
- **Frozen tests:** acceptance and regression tests are frozen before any run.
- **Correctness first:** correctness is the first result. Cost and time are counted per accepted change, with failed runs included.
- **Set in advance:** the non-inferiority margin.

A convention that's no worse and cheaper is worth keeping.

## References

- D. L. Parnas, "On the criteria to be used in decomposing systems into modules," *CACM* 15(12):1053–1058, 1972. DOI [10.1145/361598.361623](https://doi.org/10.1145/361598.361623)
- T. Gloaguen et al., "Evaluating AGENTS.md," arXiv:2602.11988v3. https://arxiv.org/abs/2602.11988v3
- Z. Lin et al., "How Much Static Structure Do Code Agents Need?," arXiv:2606.26979v2, incl. Sec. 5.2. https://arxiv.org/html/2606.26979v2#S5.SS2
- A. Thillen et al., "CodeTaste," arXiv:2603.04177v2, Table 5. https://arxiv.org/abs/2603.04177v2
- R. Lopopolo, "Harness engineering," OpenAI, Feb 11, 2026. https://openai.com/index/harness-engineering/
- A. Gray, "Minions, Part 2," Stripe, Feb 19, 2026. https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents-part-2
- METR, Jul 10, 2025. https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/
- METR, Feb 24, 2026. https://metr.org/blog/2026-02-24-uplift-update/
- DORA 2025, https://dora.dev/research/2025/dora-report/; figures from https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report
- A. Aryan, "A faster lookup doesn't prove a faster agent," musafir.codes, Dec 26, 2026. https://musafir.codes/blog/a-faster-lookup-doesnt-prove-a-faster-agent

## Companion example: acceptance_metrics.py

```python
"""Acceptance metrics for agent-authored changes. Python 3 standard library only.

Definitions (choose your own "accepted" rule; here: passed the frozen
acceptance and regression suite AND merged):
- cost per accepted change = cost of ALL attempts (failed ones included)
  / number of unique accepted changes
- rework rate = share of MATURE accepted changes reworked within the window.
  A change is mature once it was accepted at least `window` before observed_at;
  younger changes are censored (reported, not counted either way).

Run the synthetic fixture: python3 -I acceptance_metrics.py -v
The fixture is made-up input that checks the arithmetic. It is not data.
"""
from dataclasses import dataclass
from datetime import datetime, timedelta
import unittest

@dataclass(frozen=True)
class Attempt:
    attempt_id: str
    task_id: str
    cost: float                    # model + compute cost of this attempt
    change_id: str | None = None   # set only if the attempt's change was accepted

@dataclass(frozen=True)
class AcceptedChange:
    change_id: str
    task_id: str
    accepted_at: datetime
    reworked_at: datetime | None = None   # first revert or follow-up fix

def acceptance_report(attempts, changes, observed_at, window=timedelta(days=30)):
    if len({a.attempt_id for a in attempts}) != len(attempts):
        raise ValueError("duplicate attempt_id")
    if len({c.change_id for c in changes}) != len(changes):
        raise ValueError("duplicate change_id: each accepted change must be counted once")
    known = {c.change_id for c in changes}
    for a in attempts:
        if a.cost < 0:
            raise ValueError(f"negative cost in {a.attempt_id}")
        if a.change_id is not None and a.change_id not in known:
            raise ValueError(f"{a.attempt_id} points to unknown change {a.change_id}")
    for c in changes:
        if c.accepted_at > observed_at:
            raise ValueError(f"{c.change_id} accepted after observed_at")
        if c.reworked_at is not None and not (c.accepted_at <= c.reworked_at <= observed_at):
            raise ValueError(f"{c.change_id} has an invalid rework time")

    total_cost = sum(a.cost for a in attempts)
    mature = [c for c in changes if observed_at - c.accepted_at >= window]
    reworked = [c for c in mature
                if c.reworked_at is not None and c.reworked_at - c.accepted_at <= window]
    return {
        "attempts": len(attempts),
        "accepted_changes": len(changes),
        "total_cost": total_cost,
        "cost_per_accepted_change": total_cost / len(changes) if changes else None,
        "mature_changes": len(mature),
        "censored_changes": len(changes) - len(mature),
        "rework_rate": len(reworked) / len(mature) if mature else None,
    }

class SyntheticFixture(unittest.TestCase):
    NOW = datetime(2027, 1, 31)

    def setUp(self):
        d = lambda n: self.NOW - timedelta(days=n)
        self.changes = [
            AcceptedChange("c1", "t1", accepted_at=d(40), reworked_at=d(30)),  # mature, reworked on day 10
            AcceptedChange("c2", "t2", accepted_at=d(5)),                      # too recent: censored
        ]
        self.attempts = [
            Attempt("a1", "t1", 2.0),                  # failed attempt: still costs
            Attempt("a2", "t1", 1.0, change_id="c1"),
            Attempt("a3", "t2", 1.0, change_id="c2"),
            Attempt("a4", "t2", 0.5, change_id="c2"),  # retry that re-merged the same change
        ]

    def test_failed_attempts_count_in_cost(self):
        r = acceptance_report(self.attempts, self.changes, self.NOW)
        self.assertEqual(r["total_cost"], 4.5)
        self.assertEqual(r["accepted_changes"], 2)          # c2 counted once
        self.assertEqual(r["cost_per_accepted_change"], 2.25)

    def test_recent_merges_excluded_from_rework_denominator(self):
        r = acceptance_report(self.attempts, self.changes, self.NOW)
        self.assertEqual(r["mature_changes"], 1)
        self.assertEqual(r["censored_changes"], 1)
        self.assertEqual(r["rework_rate"], 1.0)

    def test_duplicate_change_rejected(self):
        with self.assertRaises(ValueError):
            acceptance_report(self.attempts, self.changes + [self.changes[1]], self.NOW)

    def test_negative_rework_interval_rejected(self):
        bad = [AcceptedChange("c1", "t1", accepted_at=self.NOW - timedelta(days=40),
                              reworked_at=self.NOW - timedelta(days=41))]
        with self.assertRaises(ValueError):
            acceptance_report([Attempt("a1", "t1", 1.0, "c1")], bad, self.NOW)

if __name__ == "__main__":
    unittest.main()
```

Four synthetic fixture tests passed on independent local Python 3.12 execution. This is an arithmetic example, not a benchmark of real coding agents.
