# R2 Companion

A privacy-first, unofficial reference app for Rivian R2 owners. This first build searches **six original notes about the companion**. It demonstrates on-device retrieval, source citations and abstention before vehicle instructions are introduced. For vehicle operation, use the [official R2 Owner’s Guide](https://rivian.com/support/article/r2-owners-guide).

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

## Deploy to GitHub Pages

1. In the repository’s **Settings → Pages → Build and deployment**, select **GitHub Actions** as the source. [Repository Pages settings](https://github.com/jrrychen/rivian-r2-companion/settings/pages)
2. Commit the project files, including `.github/workflows/ci.yml`, and push to `main`. The workflow builds the app, runs its checks and publishes the tested `dist/` directory. The local guide PDF is ignored by Git.
3. Open **Actions → Check and deploy R2 Companion**. When the **deploy** job succeeds, its environment link opens the live site. [Workflow runs](https://github.com/jrrychen/rivian-r2-companion/actions/workflows/ci.yml) · [Site URL](https://jrrychen.github.io/rivian-r2-companion/)

Subsequent pushes to `main` repeat the deployment. To republish the current commit, use **Run workflow** on `main`. Pull requests run the checks only. [GitHub Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## Guide provenance

The supplied file `r2-owners-guide/r2-my27-og-en-us-2026410.pdf` matches Rivian’s U.S. November 2026 edition for model year 2027, software 2026.41. The project records the digest and official URL. The local guide directory is ignored by Git and excluded from the app. Searchable manual import, verified procedural context, physical iPhone testing and offline page reload are later milestones. [Source register](docs/DATA_SOURCES.md)

## Project documents

- [Product requirements](docs/PRD.md) and [implementation plan](docs/ROADMAP.md)
- [Retrieval architecture](docs/ARCHITECTURE.md) and [design decisions](docs/DECISIONS.md)
- [Evaluation, measurements and remaining tests](docs/EVALUATION.md)
- [Data sources, model selection and rights](docs/DATA_SOURCES.md)
- [Repository engineering guide](AGENTS.md) and [MIT license for project-authored work](LICENSE)
