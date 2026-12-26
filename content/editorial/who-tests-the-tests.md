---
title: "Who tests the tests?"
slug: "who-tests-the-tests"
description: "When AI agents write both code and tests, a green build can conceal a misunderstood requirement. A small experiment in checking the checker."
author: "Ashish Aryan"
date: "2026-12-26"
category: "Software"
kind: article
tags: ["AI agents", "Software verification", "Testing"]
published: true
---

An AI agent misunderstands a requirement. It writes the wrong code. Then it writes tests that agree with the wrong code.

CI goes green.

This is the part of AI-driven software development that interests me. Generating code is getting easier. Establishing that it does what we intended is a different problem.

## A green build can tell the wrong story

Suppose the requirement is simple: allow entry to a person aged 18 or older.

We write a test for someone who is 18, another for someone who is 21, and a third for someone who is 40.

All three pass. We might be tempted to call the implementation correct. But so would this function:

```python
def can_enter(age):
    return True
```

The issue is not how many tests passed. It is that none of them would fail a function that accepts everybody.

Testing age 17 as well as age 18 makes a difference. One checks that the restriction is enforced; the other checks that it is not too restrictive. We can challenge the behavior on both sides of the boundary.

This is familiar to anyone who writes software. It becomes especially relevant when an agent is responsible for interpreting the requirement, implementing it, and deciding what the tests should expect. If all three steps inherit the same misunderstanding, we may have agreement without correctness.

## Checking the checker

In testing, the part that determines whether the observed result is correct is often called a **test oracle**. For an assertion about an API response, the oracle might be the expected status code, or a rule about the resulting state.

What would happen if we tested a candidate for that rule against examples whose expected outcomes were established independently of the candidate?

I tried a small experiment using JSON Schema, which provides well-defined validation rules without requiring assumptions about somebody's private business logic.

I chose four individual constraints from its 2020-12 validation vocabulary:

- `minimum` and `maximum`: lower and upper numeric limits.
- `minItems`: a minimum array length.
- `required`: whether specified property names exist in an object.

For each keyword, I created eight candidate validators. There were four reference candidates in total; the other variants deliberately contained mistakes, including accepting everything, rejecting everything, using an exclusive rather than inclusive bound, and confusing property presence with truthiness.

That gave me 32 candidates. Before looking at the external evaluation labels, I froze two audit sets with the same maximum number of probes per candidate.

| Audit | What it checks |
|---|---|
| Positive-only | Eight examples that should be accepted |
| Two-sided | Four examples that should be accepted and four that should be rejected |

The audit accepts a candidate only if it agrees with every assigned probe. These were explicit, specification-derived expected answers, not outputs from the candidate itself.

I then compared the accepted candidates against 36 labeled reference cases from a pinned revision of the public JSON Schema Test Suite. The cases were selected using a documented, dialect-aware filter for schemas containing only the keyword under examination.

## What changed?

Both audits had eight assigned probes per candidate. Here is what the external cases revealed:

| | Positive-only | Two-sided |
|---|---:|---:|
| Candidates accepted | 14 | 5 |
| Accepted candidates with external mismatches | 10 | 1 |
| Incorrect accept decisions across those accepted candidates | 24 | 1 |
| Incorrect reject decisions across those accepted candidates | 5 | 0 |

The two-sided audit admitted nine fewer candidates with errors on the external cases. It retained all four reference candidates.

But one faulty variant still passed. It ignored a required property whose name was the empty string. JSON permits such a property name, and the schema can require it. The external suite contained a case that the audit did not cover.

There was another interesting detail: both audits rejected two variants that agreed with every external case for their keyword. One incorrectly demanded truthy property values; the other disallowed extra properties. Independent examples derived from the specification exposed both mistakes.

This matters because the reference cases, too, are finite. Matching every one of them is not a proof of the full specification.

## What I take from this

This is a development experiment with constructed candidate validators, not a benchmark of AI-generated tests. The result does not establish a general defect-detection rate, novelty, token savings or a finished solution for automated software verification.

What it does demonstrate is a mechanism: independently sourced examples of allowed and prohibited behavior can help reject defective candidate checks before trusting them.

The harder question is how to do this for real product requirements, where the rules are not always as precise as a schema specification. We would need independently adjudicated outcomes, real agent-generated assertions, and unseen tasks. We would also need to account for valid behavior that a checker might wrongly reject.

I don't think more tests alone are the answer. Before asking an agent to write another one, I want to know where its expected answer comes from.

## References

- [JSON Schema 2020-12 validation vocabulary](https://json-schema.org/draft/2020-12/json-schema-validation), sections 6.2.2, 6.2.4, 6.4.2 and 6.5.3.
- [JSON Schema Test Suite, pinned source](https://github.com/json-schema-org/JSON-Schema-Test-Suite/tree/5010d028b8ad1ae1cce4ee85e495730cd38f374a/validation/tests). External reference data, MIT licensed.
- [Req2Test-Bench](https://arxiv.org/abs/2610.36584). Related research on requirement-driven test generation; not evaluated in this experiment.
