# Product requirements

An R2 owner should be able to ask a question in ordinary language, find the applicable passage in the official Owner’s Guide, and open the exact source to check it. The app is an independent project. It must keep a question and any owner-supplied documents on the device.

## Initial deliverable

Build a static proof of concept using short, project-authored notes about the app. Someone can try keyword retrieval immediately, enable browser-based semantic retrieval, ask a paraphrased question and follow a result to the corresponding note. A reader looking for vehicle instructions can open Rivian’s guide. Manual-backed procedures require a subsequent ingestion and verification milestone.

| User need | Acceptance check for the demo |
| --- | --- |
| Understand what is searchable | The search view identifies the demo corpus and the project’s unofficial status. Each presented passage traces to an original note. |
| Use the app on a phone | Search, read a source and change appearance using a narrow viewport. All actions have keyboard access and visible focus. |
| Search before the model is ready | A first visit can run a keyword query. A blocked model download leaves a working search path and a comprehensible status. |
| Search by meaning | In a browser with real weights, a paraphrase retrieves its relevant note. The semantic path embeds the user’s query locally. |
| Recognize insufficient evidence | An unsupported question can produce an explicit abstention. The demo supplies no generated vehicle instructions. |

## Guide navigation milestone

An owner can now import the verified U.S. 2026.41 PDF, browse its bookmark hierarchy as section paths, search the headings locally and open the complete local or official PDF at the destination. The active guide survives reloads and can be removed. Acceptance checks cover edition mismatch, replacement, v1 history migration, keyword fallback and real-model paraphrases. [Scope and measurements](MANUAL_IMPORT.md)

## Full product

| Surface | Owner outcome | Additional release requirement |
| --- | --- | --- |
| Ask R2 | Find cited passages with natural-language questions. | Results resolve to the active edition, section and page. Ambiguous or insufficient evidence triggers abstention. |
| Owner’s Guide | Browse and search the section hierarchy. | A source link opens the cited page and identifies locale, model year and software applicability. |
| Troubleshooting | Search by symptom or informal wording. | Preserve qualifying conditions and related warnings. Distinguish an unsupported premise from a documented condition. |
| Quick Reference | Reopen a frequently needed procedure. | Each entry carries its reviewed context and edition. On an edition change, revalidate the entry. |
| Emergency Guide | Find a verified safety-critical reference quickly. | Review complete passages and official links against the chosen edition before showing any instruction. Withhold incomplete procedures. |
| Settings | Inspect theme, manual edition and verification, model availability, local history and storage. | Give owners control over saved history and imported data. Make download, removal and re-import states clear. |

Support light and dark themes and previously cached resources offline. A starter download may need connectivity. Use no generative model, API key, paid inference or backend server. Public deployment must contain only redistributable material. See the [data source register](DATA_SOURCES.md) and [acceptance milestones](ROADMAP.md).
