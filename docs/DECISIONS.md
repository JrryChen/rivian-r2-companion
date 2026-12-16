# Architecture decisions

## 001 · Keep retrieval on the device

**Accepted for the demo.** React and TypeScript compile to static assets. MiniSearch serves immediate lexical results. Transformers.js performs feature extraction in a browser worker. Source passages are rendered directly. The owner’s questions, history and future manual imports stay on-device. The initial asset download still reaches the asset host. This choice makes download size, cache eviction and worker failures part of the user experience.

## 002 · Start with an original corpus

**Accepted for the demo.** Project-authored notes about the companion exercise source linking, model execution and abstention without distributing manual text. Each citation points back to its exact sample note. The official R2 guide link is a separate destination. Before permitting a manual-backed answer, record rights, digest, edition, page map and context verification. Client-side import is the preferred experiment for privately held PDFs. See [data sources](DATA_SOURCES.md).

## 003 · Establish a WASM embedding baseline

**Accepted for the demo.** Use a pinned English MiniLM ONNX export with eight-bit weights, mean pooling and normalized embeddings for both passages and questions. Enable it on request in a single-threaded worker. This keeps keyword search available and avoids depending on GPU support or cross-origin isolation for multiple WASM threads. The model’s limited input length makes section-aware chunking important. Evaluate WebGPU or another embedding model only against the same held-out set and physical-device measurements. [Model card](https://huggingface.co/Xenova/all-MiniLM-L6-v2) · [ONNX Runtime Web](https://onnxruntime.ai/docs/get-started/with-javascript/web.html)

## 004 · Fuse ranks and retain an abstain outcome

**Provisional for the demo.** Semantic similarity and keyword scores use different scales. Reciprocal rank fusion uses their ordinal rankings. Separate relevance checks can exclude weak candidates before presentation. This establishes a measurable baseline. Keep the choice or replace it after evaluating keyword, semantic and hybrid modes on the same labeled manual questions. Display the cited text without a percentage-confidence label. See [evaluation](EVALUATION.md).

## 005 · Separate durable owner data from rebuildable assets

**Accepted direction for manual support.** Owner-selected source documents, preferences and history have a different lifecycle from app bundles, model resources and derived indexes. Version storage separately. Use content and preprocessing identities for indexes, and recover from interrupted replacements. A model or shell update must preserve existing owner data. Test migrations and offline reloads before making an offline support claim.

## 006 · Use bookmarks for the November 2026 guide

**Accepted for the import milestone.** The verified PDF disables copying and includes a navigable document outline. Index the headings and their ancestors in the owner’s browser. Link to the complete, edition-specific PDF. Read no page-body text and distribute no guide material or derived index. A permissioned source and a context audit would be needed to introduce extracted procedures. Store the owner’s file as bytes in IndexedDB and rebuild derived data on use. Keep semantic heading search opt-in while gathering broader mobile and retrieval evidence. [Review and measured comparison](MANUAL_IMPORT.md)
