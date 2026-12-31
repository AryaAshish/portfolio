---
title: "How do you capture negative permissions without asking dozens of questions?"
slug: "permission-matrix-for-ai-agents"
description: "A practical reviewable policy matrix for AI-assisted development, with allowed, denied and unresolved requirements and independent acceptance tests."
author: "Ashish Aryan"
date: "2026-12-31"
category: "Software"
kind: article
tags: ["AI agents", "Authorization", "Software testing", "Requirements", "System design"]
published: true
---

A practical approach to authorization requirements: draft a small role × data × action matrix, mark every assumption, let the business owner approve or edit every cell, and derive independent acceptance checks from the approved policy. Unknown requirements fail closed at runtime but remain unresolved in the record.

This is a proposed workflow, not a validated research result. It was prompted by [Oleksandr Katskevych’s ERP authorization discussion](https://www.linkedin.com/pulse/your-ai-coding-agent-making-business-decisions-whos-them-katskevych-7xegf/).

## A small worked example

Imagine a distributor with three roles that interact with purchase prices. Purchasing owns prices and is outside this matrix. Every cell is still a proposal or unresolved question.

| Role | View cost | Edit cost | Export cost |
| --- | --- | --- | --- |
| Warehouse | Proposed deny | Proposed deny | Proposed deny |
| Sales | Unknown | Proposed deny | Proposed deny |
| Planner | Proposed allow | Proposed deny | Unknown |

Why these proposals? Warehouse receives quantities; viewing costs may be unnecessary. Sales may need a margin signal rather than actual purchase cost. Planners may need costs to compare suppliers. Editing is proposed to remain with purchasing. Exporting is a separate risk because data can leave the application. These are assumptions, not policy.

**Owner review.** In this illustration, the owner reviews all nine cells, confirms the warehouse denials and the editing denials, denies direct sales access to purchase cost, and approves planner read access only for assigned product categories. Planner export remains unresolved while Finance is consulted. Sales margin-band access would require separately approved data, actions and scope; it is not implied by the denial of cost access.

Save an explicitly approved version of the policy with conditions and open questions. Runtime behavior is deliberately conservative: unless a matching approved allow and all conditions apply, deny execution. An unresolved export request remains an unanswered requirement, not a permanent business prohibition.

## Test the negative half

Derive tests from the owner-approved version, independently of the implementation. An allowed test checks a planner reading cost for an assigned category. Denied tests check an unassigned category, sales retrieving cost through the API or exports, and warehouse staff attempting edits. Pending tests check that the unresolved planner export is refused until the policy is updated. Include search, reports and all alternate access paths; hiding a field in the UI isn't authorization.

Conditions such as category ownership, monetary thresholds, expiry and separation of duties are not solved by a plain role table. Put them in the policy explicitly and test role combinations. Review changed roles and data whenever the policy evolves. A reviewable matrix may be easier than a long questionnaire, but it can bias the owner's answers or be rubber-stamped. We should measure owner effort and missed requirements rather than assume improvement.

**Practical checklist:** (1) inventory roles, protected data and actions; (2) write proposed allow/deny/unknown and assumptions; (3) review every cell and exception with the owner; (4) version the policy, including unanswered questions; (5) deny anything not authorized; (6) derive independent allowed, denied and pending tests for every path; (7) retest on revisions.

Related primary guidance: [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), [OWASP ASVS 5.0.0 V8, especially 8.1.2](https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x17-V8-Authorization.md), [NIST ABAC SP 800-162](https://csrc.nist.gov/pubs/sp/800/162/upd2/final). XACML’s runtime Permit/Deny/NotApplicable/Indeterminate distinction is a useful analogy, not a definition of requirements states: [OASIS XACML 3.0](https://docs.oasis-open.org/xacml/3.0/xacml-3.0-core-spec-en.html).
