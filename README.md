# R2 Companion

A privacy-first, unofficial reference app for Rivian R2 owners. Open the verified Owner’s Guide to search its bookmarked sections with keywords or an optional on-device embedding model. Each result opens the original PDF at its cited page. The six-note sample library is also available without a guide.

## Search your guide

1. Open **Owner’s Guide**. On the first visit it downloads the verified edition directly from Rivian. Later visits reuse the saved copy. **Open a local PDF** is available if the download fails. The supported file is the U.S. November 2026 edition for model year 2027, software 2026.41. The app checks the file contents against the verified edition.
2. Enter a topic such as **fob software**. Select **Enable semantic heading search** to use natural-language questions. For example, try **Where do I read about updating the car software?**
3. Open **Local PDF** or **Official PDF** to read the full source. A link lands on the start page of the section. Some topics span several pages, and browser PDF viewers vary in their support for page fragments.
4. The guide stays in this browser until you choose **Remove guide** or the browser clears its storage. First-time semantic search downloads public model assets. PDF import and keyword navigation work with just the app assets. [Official guide listing](https://rivian.com/support/article/r2-owners-guide)

## Run locally

Use Node 24 LTS or a supported Node version listed in `package.json`. From this checkout:

```sh
npm ci
npm run dev
```

Open the project URL printed by Vite, usually [localhost:5173/rivian-r2-companion/](http://localhost:5173/rivian-r2-companion/). Search for **dark theme** and follow **Read source** to the complete note. Then try **How can I switch to a darker color scheme?** Enable semantic search and watch the same question gain a source when the model is ready. A question about tire pressure should produce an abstention.

Keyword search is available immediately. The semantic option downloads a pinned MiniLM model (about 23 MB for the weights) and runtime assets. Transformers.js runs single-threaded WASM in a worker and combines semantic matches with MiniSearch results. Questions stay in the browser. The five most recent searches are saved in local IndexedDB and can be cleared. Appearance follows the system or a saved light/dark choice.

## Verify

```sh
npm test
npm run build
npx playwright install chromium webkit
npm run test:e2e
npm run test:model
npm run evaluate
```

The build includes strict type checking. Browser tests serve the production build on loopback under the GitHub Pages project path. The standard suite exercises search, citations, local storage and failed model downloads. The model suite uses real weights and tests inference after disconnecting the browser. The evaluation command compares the three retrieval methods on labeled demo questions. First-time model checks require network access. GitHub Actions runs the unit, build and standard browser checks. To inspect the build locally, use `npm run preview`.

With the verified PDF present in the ignored `r2-owners-guide/` directory, run `npm run test:guide` for real-file Chromium and WebKit checks, including semantic search. Use `npm run evaluate:guide` to compare ranking methods on the imported headings. [Manual navigation evaluation](docs/MANUAL_IMPORT.md)

## Deploy to GitHub Pages

1. In the repository’s **Settings → Pages → Build and deployment**, select **GitHub Actions** as the source. [Repository Pages settings](https://github.com/jrrychen/rivian-r2-companion/settings/pages)
2. Commit the project files, including `.github/workflows/ci.yml`, and push to `main`. The workflow builds the app, runs its checks and publishes the tested `dist/` directory. The local guide PDF is ignored by Git.
3. Open **Actions → Check and deploy R2 Companion**. When the **deploy** job succeeds, its environment link opens the live site. [Workflow runs](https://github.com/jrrychen/rivian-r2-companion/actions/workflows/ci.yml) · [Site URL](https://jrrychen.github.io/rivian-r2-companion/)

Subsequent pushes to `main` repeat the deployment. To republish the current commit, use **Run workflow** on `main`. Pull requests run the checks only. [GitHub Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## Guide provenance

The supplied file `r2-owners-guide/r2-my27-og-en-us-2026410.pdf` matches Rivian’s U.S. November 2026 edition for model year 2027, software 2026.41. The project records the digest and official URL. The local guide directory is ignored by Git and excluded from the app. Body-text search, reviewed procedural answers, physical iPhone testing and offline page reload remain open milestones. [Source register](docs/DATA_SOURCES.md)

## Project documents

- [Product requirements](docs/PRD.md) and [implementation plan](docs/ROADMAP.md)
- [Retrieval architecture](docs/ARCHITECTURE.md) and [design decisions](docs/DECISIONS.md)
- [Evaluation, measurements and remaining tests](docs/EVALUATION.md)
- [Data sources, model selection and rights](docs/DATA_SOURCES.md)
- [Repository engineering guide](AGENTS.md) and [MIT license for project-authored work](LICENSE)
