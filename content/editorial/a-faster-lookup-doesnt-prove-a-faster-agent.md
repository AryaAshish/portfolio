---
title: "A faster lookup doesn't prove a faster agent"
slug: "a-faster-lookup-doesnt-prove-a-faster-agent"
description: "What happened when I tried to give coding agents a reusable index of project knowledge instead of making them search from scratch."
author: "Ashish Aryan"
date: "2026-12-26"
category: "Software"
kind: article
tags: ["AI agents", "Context retrieval", "Software engineering"]
published: true
---

Imagine an agent asked to modify a feature in a large application.

The requirement is a few lines long. But the answer is scattered across architecture documents, configuration files, source code and the repositories of dependencies. There may be a newer implementation and an older document describing something else. Before writing a line of code, the agent has to figure out which evidence matters.

Tomorrow, another agent working on a different feature might go through much of the same material.

I wanted to see if we could avoid that repeated exploration by building a project-level context resolver: something that organizes project knowledge once and returns precisely the evidence an agent needs, at the revision it needs it.

## Give the agent a map, not a bigger pile of documents

The approach starts with ingestion. Rather than treating every document as a separate search problem, organize knowledge by topic and source. Think of a map keyed by classes such as configuration, public interfaces, architecture and dependencies. Each class describes the material it contains and points to the relevant source nodes.

The prototype explored three levels of search:

- **Micro:** locate a specific fact, symbol or component.
- **Meso:** widen to related components, documentation and callers when the immediate evidence is incomplete.
- **Macro:** expand across the project and its dependency repositories only when necessary.

I tested pieces of that idea using lexical indexes, graph expansion from document titles, relevance reranking, source receipts and an exact-query cache. A result is not simply a summary. It needs to retain its source, revision and exact supporting passage, with missing material explicitly marked.

## Can we find more evidence?

The first test used the public BEIR HotpotQA collection: 5,233,329 Wikipedia lead excerpts, totaling approximately 2.15 GB of source JSONL. These are not enterprise documents, but the questions require finding multiple supporting articles.

I froze a sample of 30 queries without their relevance judgments. I compared local lexical search against a hybrid combining lexical candidates, title-based graph expansion and offline MiniLM reranking.

| Retrieval method | All labeled support in top 10 | All labeled support in top 20 |
|---|---:|---:|
| Lexical | 12/30 | 14/30 |
| Hybrid | 15/30 | 20/30 |

This was encouraging. The hybrid found all labeled supporting articles for six additional questions within a 20-result budget. It still missed complete support on ten questions. And the experiment measured retrieval relevance, not whether an agent could use those articles to answer correctly.

## How expensive is the lookup?

In a narrower control over 714 selected articles, both arms used the same query and ranking function. The stronger baseline traversed articles whose tokens had already been prepared in memory.

Over 300 measured lookups per arm, the median was 25.257 ms for the linear traversal and 1.502 ms for the in-memory SQLite index, with identical ordered top-ten results. The index took another 674 ms to build. This is a component-level speed comparison on a small, warm slice; it excludes the model, network and one-time preparation.

Caching gave another useful observation. In a separate public-code experiment, an expensive exact-file query took a median of 507.78 ms directly and 3.19 ms on a persistent cache hit. The returned bytes were identical. For two cheap symbol queries, however, the cache was slower than the direct index.

If the same evidence is returned to a model, the cache avoids search work, not necessarily model tokens. And caching the wrong passage simply makes it faster to get the wrong passage.

## Then I tried a software task

On a 27,642-file Kubernetes, Autoscaler, Metrics Server and website snapshot, a matched five-question test tied at 4/5 strict answers and 14/15 supported facts. The indexed route actually returned more approximate evidence tokens: 31,500 versus 28,237. These are payload counts, not total model usage.

A more realistic test asked an agent to clarify Kubernetes documentation around `CrashLoopBackOff`, separating the restart-backoff reason and the status displayed by kubectl from the actual Pod phase and container state.

Both routes worked from the same pinned four-repository snapshot of 28,215 public files. One used direct repository search. The other could use the resolver and fall back to that search.

In the read-only repeat, both produced patches that applied and passed a narrow semantics review. The difference was in the evidence and time.

| Route | Elapsed time | Complete cited support |
|---|---:|---|
| Direct repository search | 57.058 s | Yes |
| Resolver with fallback | 64.947 s | No |

The direct route read the decisive assignment to the container's waiting reason. The resolver packet ended two lines earlier, and the guided agent did not recover the missing evidence. Its patch also needed a repair to apply. Rebuilding the index and its scope sidecar had taken about 148 seconds separately.

One task and one repeat do not establish a stable speed estimate. They do show that backend speed does not guarantee faster end-to-end completion. Model-token and spend telemetry were unavailable.

## Where I ended up

I would not replace repository search with a resolver today. I would treat it as a route an agent can choose when the question spans many sources: retrieve narrowly, check that every material claim has supporting evidence at the right revision, and search directly for whatever is missing.

The experiments demonstrated useful retrieval and cache properties. They did not establish higher answer accuracy, lower model spend or faster software delivery. The next meaningful test needs held-out project tasks, independently scored answers and patches, and full timing and token accounting, including indexing, fallback and retries.

Finding the right text is only the first part. Knowing whether you have enough evidence to act on it may be the more interesting problem.

## References

- [BEIR HotpotQA](https://huggingface.co/datasets/BeIR/hotpotqa), public retrieval corpus and labels.
- [HotpotQA](https://hotpotqa.github.io/), multi-document question answering.
- [MiniLM model used for reranking](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2/tree/1110a243fdf4706b3f48f1d95db1a4f5529b4d41).
- Five-question test source pins: [Kubernetes](https://github.com/kubernetes/kubernetes/tree/60a317eadfcb839692a68eab88b2096f4d708f4f), [Autoscaler](https://github.com/kubernetes/autoscaler/tree/1959f5f61f6c4b818e668bd52fcd160c0d751fe4), [Metrics Server](https://github.com/kubernetes-sigs/metrics-server/tree/096960107da4a1b2e2ec83b2ac3424248cfc0ad5), [Website](https://github.com/kubernetes/website/tree/b9ab6105d0e3b6824dc368d3dd3b101fb4774575). The patch repeat used a freshly rebaselined corpus.
