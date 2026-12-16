# Source register

## Verified U.S. R2 Owner’s Guide

On December 14, 2026, the English (United States) link on Rivian’s R2 support page resolved to the PDF below. The cover identifies the market, month, software and model year. The local file and a fresh download from that link produced the same SHA-256. This verifies the edition at the time of inspection. [Rivian support listing](https://rivian.com/support/article/r2-owners-guide) · [Edition-specific PDF](https://assets.ctfassets.net/2md5qhoeajym/4WqYEOWo8zzPp1PBNMumN5/faedcd493a3115cd45077fb9c6775077/r2-my27-og-en-us-2026410.pdf)

| Field | Verified value |
| --- | --- |
| Local file | `r2-owners-guide/r2-my27-og-en-us-2026410.pdf` |
| Title | Rivian R2 Owner’s Guide |
| Market and language | United States, English |
| Published | November 2026 |
| Software version | 2026.41 |
| Model year | 2027 |
| File size | 5,419,899 bytes |
| SHA-256 | `d0f73ca2b6935226d7487d0550948bd5e8158e4efffec89026cf98e58986a34e` |
| Application status | Digest verified. Local import supports all 328 navigable bookmarks. Procedure verification is pending. |

To verify another local copy on macOS, run the following command and compare all 64 digits. Reused filenames alone cannot identify a revision.

```sh
shasum -a 256 r2-owners-guide/r2-my27-og-en-us-2026410.pdf
```

### Fetch and import feasibility

A Chromium page with origin `https://jrrychen.github.io` fetched the full edition-specific URL using a credential-free browser fetch. The response was HTTP 200, type `cors`, and the body hashed to the value above. An eight-byte range request with the same Origin header returned HTTP 206, `Content-Type: application/pdf` and `Access-Control-Allow-Origin: *`. The landing page resolves its link after rendering. Future update checks should follow that link and verify the file again. Cross-origin behavior can change by URL and edition.

The guide screen fetches this edition directly from the official asset URL when no saved copy is available on first visit. Both downloaded bytes and files chosen through the optional picker follow the same digest verification and local PDF.js 6.5.438 (Apache-2.0) import. The PDF permits printing and disables copying. The importer reads the outline and resolves its destinations on the device. Evaluate warning blocks, multi-column text, diagrams, inter-page steps and printed page labels before returning any vehicle instructions. [PDF.js FAQ](https://github.com/mozilla/pdf.js/wiki/Frequently-Asked-Questions) · [PDF.js document loading API](https://mozilla.github.io/pdf.js/api/draft/module-pdfjsLib.html)

### Rights and release scope

The PDF carries Rivian’s copyright notice. Rivian’s U.S. terms reserve intellectual property rights and restrict copying and redistribution. This project has no recorded public redistribution permission for the guide. Publish bibliographic metadata and official links. Keep the owner’s PDF, text, diagrams, passage indexes and derived vectors outside public artifacts. Evaluate the intended use and applicable terms before adopting a manual import or distributing any derivative dataset. CORS describes browser access only. [Rivian terms, section 16](https://rivian.com/legal/terms) · [Guide copyright notice, page 2](https://assets.ctfassets.net/2md5qhoeajym/4WqYEOWo8zzPp1PBNMumN5/faedcd493a3115cd45077fb9c6775077/r2-my27-og-en-us-2026410.pdf#page=2)

## Demonstration corpus

Sample edition 1 contains six English notes in `src/search/corpus.ts` that describe the companion itself. They were written for this repository and fall under its MIT license. Each search result carries the sample edition, reproduces a complete note and links to its source anchor. The official guide link is a separate reference. Treat changes to sample text as changes to the evaluation corpus. [Sample notes](../src/search/corpus.ts) · [Project license](../LICENSE)

## Embedding model and runtime

| Candidate | Feasibility decision |
| --- | --- |
| Xenova/all-MiniLM-L6-v2 | Selected. Apache-2.0 ONNX conversion with a roughly 23 MB q8 weight file, mean pooling and 384-dimensional English sentence vectors. Pinned to `751bff37182d3f1213fa05d7196b954e230abad9`. [Model and usage](https://huggingface.co/Xenova/all-MiniLM-L6-v2) · [Files at the pinned revision](https://huggingface.co/Xenova/all-MiniLM-L6-v2/tree/751bff37182d3f1213fa05d7196b954e230abad9/onnx) |
| onnx-community/all-MiniLM-L6-v2-ONNX | Alternative packaging of the same model family, also Apache-2.0, with fp32, fp16 and 4-bit assets. Changing the export or dtype requires a new cache identity and evaluation. [Model card](https://huggingface.co/onnx-community/all-MiniLM-L6-v2-ONNX) |
| multi-qa-MiniLM-L6-cos-v1 | Candidate specifically trained for question-to-passage retrieval. Revisit with a compatible ONNX export and the same held-out questions before changing the default. [Model card](https://huggingface.co/sentence-transformers/multi-qa-MiniLM-L6-cos-v1) |

Transformers.js v4 supplies browser feature extraction and cache support for model and WASM assets. Use the pinned runtime in the lockfile. The initial semantic run requires model, tokenizer and runtime downloads. The model host and runtime CDN can see ordinary download metadata. Questions and source vectors are processed locally. Single-thread WASM avoids dependence on cross-origin isolation for multiple threads. ONNX Runtime lists WASM support for Safari and iOS. Test on physical devices for memory, cold starts and storage eviction. [Transformers.js v4](https://huggingface.co/blog/transformersjs-v4) · [ONNX Runtime browser matrix](https://onnxruntime.ai/docs/get-started/with-javascript/web.html) · [WebKit storage policy](https://webkit.org/blog/14403/updates-to-storage-policy/)

## Dependency and design review

The initial registry check returned React and React DOM 19.3.1, Vite 8.4.3, Tailwind and its Vite plugin 4.3.5, MiniSearch 7.2.0 and Vitest 5.1.2 under MIT. TypeScript 7.0.2, Transformers.js 4.3.2 and Playwright Test 1.66.0 report Apache-2.0. Preserve third-party notices and check new versions against the declared Node engines and target browsers. The package lock records exact resolved dependencies. [Lockfile](../package-lock.json)

The Delivery Log uses a gold accent, evergreen panels, restrained navigation and light neutral surfaces. The companion uses similar navigation with navy surfaces, blue links and the same yellow accent. [Delivery Log reference](https://github.com/jrrychen/rivian-r2-delivery-checklist)
