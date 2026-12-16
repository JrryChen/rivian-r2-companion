# Owner’s Guide import review

## Source and navigation scope

The U.S. November 2026 R2 guide for MY2027 and software 2026.41 contains 450 PDF pages. Its permissions allow printing and disable copying. The app uses PDF.js 6.5.438 to read the verified file’s structural outline and destination references. All 328 bookmarked headings across 15 top-level sections resolved to physical pages. The document supplies no PDF page-label dictionary. Links use a one-based physical page number. The verified digest and both official URLs are in the [source register](DATA_SOURCES.md).

Each result names a heading, gives its parent path and opens the complete guide. Multiple headings can legitimately land on the same page. A section’s start page can precede its warning or the end of its table. The only distributable manual information in the application is edition and citation metadata. Import, keyword indexing and optional heading embeddings all use the owner’s local file.

## Visual page check

Local page renderings for physical pages 12–32 were inspected alongside the resolved bookmarks. Printed footer numbers matched physical page numbers in that sample. Heading destinations were compared with the chapter opening, diagram titles and subsequent section boundaries. These examples illustrate why the source viewer must retain access to neighboring pages.

| Physical pages | Observation |
| --- | --- |
| 12–13 | A legend and a hazard notice occupy different pages. Their bookmarks land on the corresponding page. |
| 14–16 | An exterior illustration and table start on page 14. A caution continues on 15. A different exterior view starts on 16. |
| 17–20 | Both illustrated lighting tables continue onto a second page. |
| 21–23 | Three cabin views have distinct start pages. |
| 24–27 | An overview, diagram, notice and continuation span 24–26. A separate heading starts on 27. |
| 28–32 | Software-update material continues from 28 to 29. The key-fob topic starts on 30. A new chapter starts on 32. |

To reproduce, check the local SHA-256, run the app, select the file and compare the returned page with the printed footer and visual heading. The app accepts a new filename for identical bytes and rejects a different edition even under the expected filename. The initial layout review covers these pages. The cross-chapter review below checks additional destinations. Native viewers may handle a page fragment differently, so every result also shows the page number.

## Starter navigation benchmark

Run `npm run evaluate:guide` with the local file present. The harness loads the production importer, then passes its bookmark records to a browser worker. It never persists a derived index. One case specifies one expected physical page or an abstention. Multiple matching headings on a page count once. Within the original ten cases, six are development examples and four were reserved before scoring, and the run used the existing demo thresholds without tuning. [Queries and labels](../scripts/evaluate-guide.worker.ts)

Chromium 160.0.8195.19 on arm64 macOS compared eight answerable cases and two unsupported cases on December 16, 2026. MRR and Recall@5 are measured after the relevance gates.

| Method | Correct page first | Recall@5 | MRR | Correct return/abstain | Unsupported withheld |
| --- | ---: | ---: | ---: | ---: | ---: |
| Keyword | 4/8 | 0.500 | 0.500 | 6/10 | 2/2 |
| Semantic | 5/8 | 0.625 | 0.625 | 7/10 | 2/2 |
| Hybrid | 6/8 | 0.750 | 0.750 | 8/10 | 2/2 |

On the four reserved queries, keyword ranked 1/3 answerable cases first, semantic and hybrid ranked 3/3 first, and all three withheld the unsupported case. Hybrid found the cited start page for an informal software-update question. It withheld two answerable development prompts about warning symbols and the back of the cabin. This benchmark evaluates section navigation only. The sample does not measure procedure completeness or safety-critical answer accuracy.

Model preparation and heading embedding took 3.30 seconds in one fresh Chromium benchmark session. This excludes PDF parsing, UI rendering and launching Chromium. Model fetch time varies with the network. Device memory, physical iOS behavior and offline relaunch still require measurement.

## Cross-chapter navigation benchmark

The expanded run retains the original ten cases and adds ninety fixed questions. The new group tests 26 destinations across the other 14 top-level sections. Each destination has three phrasings. Twelve additional prompts request unsupported personal, financial or live information. Labels were set before running the comparison. The reviewed pages were 48, 56, 83, 96, 129, 135, 145, 153, 219, 230, 284, 304, 319, 322, 334, 338, 362, 364, 366, 384, 398, 422, 426, 439, 443 and 450. Their headings and printed footers were checked on rendered PDF pages. The scoring unit is a physical page and each query has at most one labeled destination. [Cross-chapter questions](../scripts/guide-navigation-cases.ts)

On December 16, 2026, the real browser model ran on the same U.S. edition with the existing ranking thresholds. Of 100 questions, 86 target guide pages and 14 call for abstention. Multiple phrasings of a single intent are correlated. Results measure navigation across this edition, and a different relevant page can receive a zero under single-page scoring.

| Method | Expected page first | Expected page in top five | MRR | Unsupported withheld | Correct return/abstain |
| --- | ---: | ---: | ---: | ---: | ---: |
| Keyword | 29/86 | 29/86 | 0.337 | 14/14 | 43/100 |
| Semantic | 48/86 | 49/86 | 0.564 | 13/14 | 63/100 |
| Hybrid | 50/86 | 51/86 | 0.587 | 13/14 | 65/100 |

Across the ninety new cases alone, hybrid ranked the target first for 44/78 answerable prompts and withheld 11/12 unsupported prompts. For “How many shares of Rivian do I own?” the hybrid results included pages 32 and 450. Those pages cannot establish personal holdings. The app presents heading links only. Review wrong-topic returns and false abstentions before adding any answer text. Run `npm run evaluate:guide` to reproduce the comparison. The JSON includes overall scores and separate development, held-out and cross-chapter scores.

## Browser checks

`npm run test:e2e` covers v1 history migration and wrong-file rejection using synthetic data. `npm run test:guide` exercises the developer’s local PDF in Chromium and mobile-emulated WebKit. Tests verify import, a same-size digest mismatch, source URLs, local PDF availability, reload, removal, real semantic ranking and a warm offline query. The keyword workflow blocks external requests and uploads. Local traces, rendered pages and source files stay outside the release. Public CI runs without a manual.

In the cross-chapter check, clicking local PDF links in desktop Chrome opened the native PDF viewer at pages 30 and 450. The viewer’s page selector confirmed each landing. Simulated IndexedDB quota errors in Chromium and mobile-emulated WebKit verified that a first import stays usable for the session and a failed replacement preserves the previously saved file across reload. Xcode listed only simulators. Actual iPhone Safari citation landing, operating-system eviction and device memory are still unverified.
