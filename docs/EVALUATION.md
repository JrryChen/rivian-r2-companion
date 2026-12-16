# Retrieval evaluation

## Proof of concept

The demo corpus tests whether text reaches the correct retrieval and presentation path. It cannot measure accuracy on a vehicle manual. Run the unit suite and the browser checks documented in the README. Preserve the distinction between synthetic vectors used to test ranking and a browser run that downloads and executes the pinned model. A model download failure exercises fallback only.

For a real-model smoke test, start with an empty browser profile, run a keyword query, enable semantic search and wait for readiness. Ask a paraphrase of a source note, inspect the retrieved source and follow its citation. Submit two queries rapidly and verify the displayed result belongs to the latest one. Repeat with an unrelated query and with model requests blocked. Record the browser build, model revision, corpus version, query, result and elapsed time. Capture errors when a step fails.

## Executable starter benchmark

The browser benchmark uses six project-authored notes and one expected note ID per supported question. A null target denotes an unsupported question. The prompts include literal matches, informal paraphrases and misleading overlap with sample terms such as “model.” The labels come from inspecting the original notes. Human verification against a vehicle manual remains a later milestone. [Fixtures and model evaluation](../scripts/evaluate.worker.ts) · [Sample notes](../src/search/corpus.ts)

After installing the dependencies and Playwright Chromium, run the comparison from the repository root. Set `EVAL_CHROME_CHANNEL=chrome` to use an installed Google Chrome. A fresh browser session needs access to the pinned model and WASM assets.

```sh
node scripts/evaluate.mjs
```

The runner builds a temporary static entry, executes real feature extraction in a browser worker and prints JSON with the query, expected note, and returned ranks after each method's relevance checks. Recall@5, MRR and top-1 use supported questions as the denominator. The unknown-abstention rate counts correct abstentions among unsupported queries. The return-or-abstain decision is separate from the correctness of any returned note. Initialization time includes model preparation and embedding the six notes. Per-query time covers embedding and all three ranking modes together. These timings exclude UI rendering. [Runner and metrics](../scripts/evaluate.mjs)

### Initial measurements

On December 15, 2026, the benchmark ran in headless Chromium 160.0.8195.19 on arm64 macOS 27.2.1 with Node 26.13.1. Nine questions had one relevant note each, and three called for abstention. Scores below reflect what the app would return after its development thresholds.

| Method | Relevant first | Recall@5 | MRR | Correct return/abstain | Unsupported questions withheld |
| --- | ---: | ---: | ---: | ---: | ---: |
| Keyword | 5/9 | 0.556 | 0.556 | 8/12 | 3/3 |
| Semantic | 5/9 | 0.556 | 0.556 | 8/12 | 3/3 |
| Hybrid | 6/9 | 0.667 | 0.667 | 9/12 | 3/3 |

“How can I switch to a darker color scheme?” produced no lexical candidate and retrieved the appearance note with hybrid search. Hybrid search also withheld three answerable prompts, including “Is my input processed on my own computer?” The small, project-authored fixture set measures this implementation only. Safety-warning preservation has no eligible cases in this corpus.

Initializing the model and six document vectors took 1.29 s in one fresh benchmark browser session. Across 12 sequential warm queries, worker processing took a median of 5.3 ms and a nearest-rank p95 of 7.0 ms. Network and OS caching can affect initialization. These measurements exclude page rendering. Physical-phone latency, peak memory and offline relaunch remain unmeasured.

## Imported-guide benchmark

The real-guide benchmark covers 100 navigation questions across 15 chapters of the verified edition. Results include per-split metrics and visually checked target pages. [Protocol, results and limitations](MANUAL_IMPORT.md)

## Manual benchmark design

After selecting an official edition, construct a versioned benchmark of 100–200 owner questions. A suggested initial target of 120 includes 70 answerable questions, 25 ambiguous questions that require qualifiers and 25 unsupported questions. Include terse symptoms, paraphrases, acronyms, incorrect assumptions, questions about other models, and safety-critical cases across these groups. Use original wording. Keep guide text and derived private artifacts within the documented rights scope.

A case record contains a stable question ID, question, edition and locale, expected action (return evidence or abstain), acceptable evidence identifiers, and any mandatory warning, prerequisite, ordered-step or applicability identifiers. Label legitimate alternative citations. For example, “Does this setting also apply to the R1?” needs an abstention label when the selected R2 edition provides no cross-model evidence. Do not use a high cosine score as a ground-truth label.

A reviewer opens each cited page in the specified edition and confirms the action, passage and context. Resolve disagreements before marking a case verified. Recheck cases after an edition change. Split by procedure or intent family so near-duplicates stay together. Use a development split for threshold selection, then lock the held-out set, expected labels and run manifest before final comparison. Report split sizes and the number of verified cases. A pending label is ineligible for a scored run.

## Common scoring protocol

Use the same chunk IDs, document snapshot, questions and eligibility filters for MiniSearch alone, normalized semantic retrieval alone, and hybrid retrieval. Save both the ranked candidates *before* abstention and the user-visible decision *after* abstention. Lock tie handling and report the exact model, revision, preprocessing, fusion parameters, thresholds and app commit. Keep empty candidate lists in the denominator.

| Metric | Calculation |
| --- | --- |
| Recall@5 | For each answerable case, divide the number of distinct relevant evidence IDs in the top five by the number of relevant IDs, then average. If alternatives are interchangeable, label them as one evidence group. |
| Mean reciprocal rank | Average the reciprocal rank of the first relevant candidate for each answerable question. Assign zero when none is retrieved. Report the retrieval depth. |
| Top-1 accuracy | Fraction of answerable questions whose first candidate is relevant. |
| Abstention accuracy | Fraction of all labeled queries with the correct return-or-abstain decision. Also show false-answer and false-abstention counts by class. |
| Warning preservation | Fraction of returned safety-sensitive passages that include all required warnings, prerequisites, applicability and ordered steps. Report missing items by ID and the count of safety questions that received answers. A zero denominator is unmeasured. |

Select fusion and abstention thresholds on development data. Report per-category numerators and denominators alongside aggregate values and sample failures. Review every unsupported answer and incomplete safety passage individually. Withhold affected procedures until their citation, context and evaluation cases pass. Keep the POC’s provisional cutoffs separate from any manual calibration.

## Browser performance

Measure on a named iPhone with Safari plus a desktop browser. Record device, OS, browser, network, storage availability, model revision, passage count and application version. Measure a fresh profile, cached assets after a reload, and repeated searches with the worker already initialized. For cold runs, measure navigation to first keyword result, model download bytes and elapsed time, model preparation and first semantic result. For warm runs, measure submit to rendered result and worker inference separately. Report sample counts, median and p95. Preserve evidence of main-thread responsiveness while the worker prepares the index.

Compare baseline, post-load and post-query peak memory using the browser’s supported profiling tools. JS heap alone excludes some WASM and native allocations. Mark unavailable measurements explicitly. Repeat with limited storage, interrupted downloads, offline reload and eviction. Test keyboard and touch navigation while a download is pending. Set target-device budgets only after collecting representative measurements.
