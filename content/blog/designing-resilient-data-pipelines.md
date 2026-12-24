---
title: 'Designing resilient data pipelines'
excerpt: 'Practical lessons from building pipelines that keep running when inputs are late, malformed or missing.'
date: '2020-04-30'
featured: false
feature_image: ''
tags:
  - name: 'Blog post'
    slug: 'blog-post'
  - name: 'Engineering'
    slug: 'engineering'
authors:
  - id: 'amina-diallo'
    name: 'Amina Diallo'
---

Data pipelines fail in ordinary ways: a source is late, a field changes type, a job runs twice. Resilience comes from handling those cases explicitly instead of hoping they never happen.

## Principles we apply

- **Make runs idempotent.** Re-running a job should produce the same result, not duplicates.
- **Validate at the boundary.** Check incoming data before it reaches the warehouse.
- **Record what happened.** Keep enough metadata to explain any output later.
- **Alert on the right things.** Late data is usually more important than a single failed row.

## A small example

If a daily import arrives twice, a natural key and an upsert keep the result correct. If a column is empty, the pipeline should write a clear status instead of silently dropping the batch.

None of this is exotic. It is simply a decision to treat failure as a normal part of the design.
