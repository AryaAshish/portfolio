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
