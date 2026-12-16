# Implementation plan

The initial deliverable covers feasibility, the static foundation and a small browser retrieval experiment. The remaining work moves an owner-supplied manual through provenance review, evaluation and release. Recheck the [source register](DATA_SOURCES.md) whenever an edition or model changes.

| Phase | Implementation | Evidence needed to exit |
| --- | --- | --- |
| 0 · Feasibility | Inspect the local checkout, related Delivery Log design, dependency versions and model artifacts. Identify Rivian’s official guide and test cross-origin access. Record license and distribution constraints. | Reproducible package lock, dated source findings and evidence for the selected model. Distinguish current official links from unconfirmed editions. |
| 1 · Foundation | Build static Pages-compatible navigation, theme controls, source browsing and lexical retrieval over original notes. Persist bounded local history with a clear action. | Type check and build. Verify a narrow viewport, keyboard search, accurate local source anchors, unsupported queries and recovery when optional downloads fail. |
| 2 · Semantic proof | Add a worker, opt-in pinned model download and identical passage/query preprocessing. Re-rank a submitted question when inference becomes available. | Exercise real browser inference on a paraphrase. Confirm a usable keyword path while downloading, after failure and on retry. Inspect request URLs for absence of query text. |
| 3 · Manual retrieval and citations | Prototype local PDF.js import against one reviewed edition. Build its page map, section tree, context-preserving chunks and pinned index. Evaluate hybrid fusion and abstention using verified labels. Add Owner’s Guide, Troubleshooting, Quick Reference and Emergency Guide views as each has reviewed sources. | Reopen every sampled citation at the correct edition and page. Exercise multi-page procedures and warnings. Reject incomplete context and incorrect applicability. Inspect distributable assets for manual material. |
| 4 · Evaluation and offline use | Expand the reviewed benchmark to 100–200 questions, compare all three retrieval modes, measure cold/warm latency and memory on mobile Safari. Add versioned offline shell caching, quota handling and migration tests. | Report results by query class. Verify a cached offline reload, interrupted import, storage eviction, model failure and upgrade from a previous schema on real hardware. Log the device and browser build. |
| 5 · Pages and freshness | Configure a reviewed Pages release through GitHub Actions. Check the official guide listing for changes and record candidates for human verification. | Test a project-path deployment, direct citation navigation, asset cache upgrade and rollback. Verify a changed edition is flagged before any new claims reach owners. |

## Current position

The first Phase 3 increment is implemented for the U.S. 2026.41 edition. Local import, digest verification, bookmark paths, keyword and opt-in semantic ranking, page citations, durable storage and removal have browser coverage. Testing includes the real guide locally and copyright-free fixtures in public CI. The Pages workflow is configured. A public release is a separate action. [Import review and benchmark](MANUAL_IMPORT.md)

The navigation benchmark now covers 100 questions across all 15 chapters. Next, investigate the measured false returns and missed destinations, validate source-link landing and storage pressure on a physical iPhone, and exercise offline app reload. A body-text pipeline requires a separate source-rights decision. The current edition disables copying. Keep troubleshooting, emergency instructions and extracted answers pending their source and context reviews.

## First manual-import experiment

1. Select an edition from the official landing page. Record URL, access date, legal scope, file digest, region, language and software applicability. Decide whether local import is feasible for that edition.
2. Inspect a small sample with ordinary text, diagrams, tables and multi-page warnings. Map page labels to PDF positions. Compare the extracted order with the visible pages. Keep the experiment and its derived data local.
3. Design the minimum context schema that can reproduce those samples. Retain links from any searchable fragment to the whole procedure. Record specific extraction failures and exclude affected content until resolved.
4. Build a sample index, verify citations by hand and curate first development and held-out cases. Measure quality and resource use against the same keyword baseline before expanding to the full guide.
5. Review measured results, rights assumptions and missing safety context with the owner before introducing manual-backed answers or distributing assets.
