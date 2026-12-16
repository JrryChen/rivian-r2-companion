# Architecture

The static app delivers a small searchable library to the browser. Its retrieval interface takes a question and returns ordered source records or an empty result. Keeping source identity throughout that interface allows the reader to verify the text even when ranking makes a poor choice.

## Demo data flow

1. React renders the search form and browsable sample library. Each of the six samples has a stable ID, a sample edition, a section, a title and an original passage. The keyword module builds a MiniSearch index over those notes.
2. Submitting a question immediately runs keyword retrieval. Term-coverage checks limit accidental matches. Each returned passage carries an anchor into the sample library. A separate link opens Rivian’s support page.
3. Enabling semantic search starts a module worker. Transformers.js fetches the pinned MiniLM assets, then runs feature extraction with WASM on one thread. The worker embeds the source text and subsequent queries using the same tokenizer, mean pooling and L2 normalization. Only the public assets require network access.
4. For unit vectors the dot product equals cosine similarity. Eligible semantic and keyword candidates are combined by reciprocal rank fusion. Each eligible list contributes the reciprocal of a constant plus the item’s rank. Weak or ambiguous matches can yield no evidence. Heuristics on these short notes need new calibration for the full manual.
5. The view tracks the submitted query so a late semantic result cannot replace a newer search. During startup or after a load failure it can continue displaying keyword results. Empty results produce an explicit abstention. Source text is rendered as text, with no generated instructions.

### Reproducing the demo ranking

MiniSearch weights title and section matches above body matches. Candidates must cover at least half of the distinct non-stopword query terms. The worker embeds each note’s title and body and computes a 384-dimensional query vector. The semantic list admits cosine similarity of at least 0.42. With no keyword candidate, the best cosine must reach 0.50 and exceed the runner-up by at least 0.06. Each eligible list contributes `1 / (10 + rank)` using one-based ranks. These development settings apply to the six English notes. Keep evaluation records tied to the exact implementation and model revision. [Ranking implementation](../src/search/index.ts) · [Embedding pipeline](../src/search/model.ts)

## Persistence and offline behavior

The demo keeps the five most recent distinct questions in the preferences store introduced in IndexedDB v1. The history control can clear them. Keep IndexedDB schema versions independent of application builds. Model resources can be cached by revision in the browser. Quotas and eviction can change availability between visits. A first download, a cache hit and an offline app reload are different acceptance checks. The full-product offline milestone adds app-shell caching and verifies each case on a target phone. [WebKit storage policy](https://webkit.org/blog/14403/updates-to-storage-policy/)

For manual ingestion, key the document by its digest and keep immutable edition metadata alongside the local file. Store sections, passages, provenance and context references under that document ID. Key derived indexes by document digest, extraction version, tokenizer, model revision, dtype, pooling and normalization. Write a new index generation before atomically switching the active pointer. Delete obsolete generations only after the new one is usable. On quota failure or interruption, retain the previous working edition. Use versioned IndexedDB upgrades for schema changes and test migrations from existing stores.

## Implemented manual navigation

`#owners-guide` restores a saved PDF or fetches the pinned official edition on first visit. A local file is an optional fallback. Both paths verify the same digest before indexing. Removing the guide stores an empty marker so a later visit waits for the user to reload it. PDF.js reads its outline in a separate PDF worker. The importer resolves destinations to one-based physical pages and retains each heading’s ancestor path and ordinal ID. Distinct headings can share a source page. Citations pair the edition with a local Blob URL or a pinned official PDF URL. The viewer receives the entire document, keeping continuation pages accessible.

IndexedDB v2 retains the v1 preferences store and adds a manual store. A single transaction replaces or deletes the verified PDF bytes. A reload rechecks the digest and rebuilds the index. The current import persists the source only. Headings and vectors live in memory. Failed validation leaves the previous guide available. A new import can run in session memory if saving fails.

MiniSearch indexes headings and their paths. The opt-in Transformers.js worker embeds path and title in batches of 16 and returns cosine similarities. The app fuses ranks using the same settings measured by the guide benchmark. The model receives questions and headings only on the device. For this edition, search returns navigation links. [Manual navigation review](MANUAL_IMPORT.md)

## Proposed pipeline for permissioned body text

- Let the owner select a legally obtained PDF using the browser file picker. Use PDF.js locally to identify headings, page boundaries, section order and text. Evaluate direct browser fetch separately for the exact official URL and origin. See the [source register](DATA_SOURCES.md).
- Compare the digest with a reviewed manifest. Track document title, model year, software version, locale, download URL, verification date and printable page labels alongside physical PDF page indices. Mark an unknown edition unverified. Avoid pooling passages across editions.
- Chunk at procedure and section boundaries. Record parent and neighboring passages plus links to warnings, prerequisites, diagrams and applicability. Split long text for indexing while retaining references to its complete display context. Flag layout-dependent or unparseable passages for review.
- Index searchable text and compute normalized vectors in the worker. Profile binary vector storage against the actual corpus. Precompute distributable embeddings only when the source terms support it. Any preprocessing change invalidates the corresponding index generation.
- Retrieve, validate the source and context references, then assemble a complete extract with edition, section, page label and a link to the reviewed PDF page. For a missing warning, uncertain qualifier or unverified edition, withhold the vehicle procedure and point to the official guide. Rendering must never silently repair missing manual text.

GitHub Pages hosts versioned application assets under the repository base path. Planned update detection compares official guide metadata and flags changes for review. An update signal by itself does not authorize a new corpus, migrate existing owner imports, or mark an edition verified.
