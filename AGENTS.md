# R2 Companion engineering guide

This repository builds an unofficial reference tool for Rivian R2 owners. The first release under development is a retrieval experiment using original notes about the companion. Consult the [product requirements](docs/PRD.md), [architecture](docs/ARCHITECTURE.md) and [implementation plan](docs/ROADMAP.md) when changing its scope.

## Answer integrity

- Render text from an identified source. Keep the source title, version and location attached through indexing, ranking and display. Label project-authored demo notes wherever users might mistake them for vehicle guidance.
- Keep the entire warning, prerequisites, sequence and applicability of a procedure together. If the source or its context cannot be verified, abstain and offer the official guide. Report similarity and rank order as retrieval signals.
- Keep downloaded manuals, extracted text, manual-derived indexes, model weights, personal vehicle data and secrets out of commits. Record provenance and permission before proposing a distributable corpus. The repository license covers project-authored work.

## Engineering

- Keep the app static and usable under its GitHub Pages project path. Keep queries, history and imported documents on the device. External downloads may supply public assets. Avoid telemetry and hosted inference.
- Use strict TypeScript. Keep corpus records, search logic and rendering distinct. Run Transformers.js feature extraction in a Web Worker. Check that keyword retrieval remains usable before and during model loading and after a failure.
- Pin the model revision. A change to the model, tokenizer, pooling, normalization, dtype or indexed text requires re-embedding and re-evaluation. Keep storage migrations independent of app deployment. Preserve source records and user preferences when invalidating derived data.
- Support keyboard use, labeled controls, visible focus, readable themes and small touch screens. Exercise the relevant interaction in a browser. Separate desktop WebKit evidence from testing on an actual iPhone.
- Use project scripts from the README. Run type checks, unit tests, the production build and relevant browser checks before reporting completion. Distinguish deterministic ranking tests from tests that actually load weights. Report the environment, failures and untested cases.
- Work in small reviewable changes. Record architectural changes in [decisions](docs/DECISIONS.md). Before a major push or deployment, summarize behavior, test evidence, tradeoffs and outstanding issues for the owner.
