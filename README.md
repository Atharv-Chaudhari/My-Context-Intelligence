# My Context Intelligence (MCI)

MCI is a personal engineering atlas: a SciSim-inspired, subject-first learning environment that combines interactive simulations, deep technical notes, coding practice, reusable learning assets, a 3D concept map, engineering workbench and personal file vault. It borrows the useful learning flow of a simulation catalogue — browse a domain, open a focused model, manipulate it, inspect the explanation and check understanding — while keeping MCI's engineering-focused content and tools.

## Product areas

- **Discover (`/`)** — subject-first homepage, global search, domain cards, featured models, recent-item continuation and links into every workspace.
- **Subjects (`/subjects/<slug>/`)** — grouped topic sections joining simulations and technical notes.
- **Simulations (`/simulations/`)** — searchable catalogue with category, subtopic, level and sort controls; 21 interactive models span algorithms, systems, databases, networks, AI and mathematics.
- **Simulation detail (`/simulations/<slug>/`)** — interactive model, model guide, objectives, prerequisites, guided missions, quiz, references and related concepts. Sorting, Dijkstra and systems models have dedicated visualizers.
- **Knowledge library (`/library/`)** — 49 MDX technical notes with search and subject filters.
- **Coding practice (`/practice/`)** — 16 starter DSA problems, topic paths, difficulty filters, hints, examples, constraints, Monaco editor, sample test runner and browser-local solved progress. This is not a remote online judge or leaderboard.
- **Authored challenge library (`/challenges/`)** — separate MDX-backed challenge collection with reusable frontmatter, examples, constraints, hints and starter code.
- **Resources (`/resources/`)** — one reusable content collection for lessons, courses, cheatsheets, videos, datasets, diagrams, flashcards, snippets, worksheets, quizzes, articles and references; five starter assets are included.
- **Concept constellation (`/explore/`)** — interactive subject graph spanning models and notes.
- **Engineering workbench (`/lab/`)** — Monaco editors, JavaScript/TypeScript worker, Python/Pyodide notebook, 3D concept and systems labs, Mermaid, KaTeX and live charts.
- **Files (`/files/`)** — nested folders, text editing, templates, uploads, rename, delete, download, full JSON backup and restore (including binary files). Storage is local to the current browser using IndexedDB; it is not cloud sync or direct GitHub editing.
- **Projects (`/projects/`)** — project records using a generic MDX template.
- **Educators (`/educators/`)** — lesson structure and print-friendly teaching workflow.
- **Request (`/request/`)** — downloadable request for a future note, model or problem.
- **Spatial workspace (`/workspace/`)** — original 3D knowledge graph remains available as a separate view.

## Add new content from templates

```bash
node scripts/new-content.mjs note distributed-tracing
node scripts/new-content.mjs simulation consensus-protocol
node scripts/new-content.mjs challenge sliding-window-maximum
node scripts/new-content.mjs project local-first-search
node scripts/new-content.mjs lesson distributed-consensus
node scripts/new-content.mjs course systems-engineering
node scripts/new-content.mjs cheatsheet sql-window-functions
node scripts/new-content.mjs video transformer-walkthrough
node scripts/new-content.mjs dataset clickstream-events
node scripts/new-content.mjs diagram agent-runtime-flow
node scripts/new-content.mjs flashcards operating-systems
node scripts/new-content.mjs snippet retry-with-backoff
node scripts/new-content.mjs worksheet tcp-investigation
node scripts/new-content.mjs quiz operating-systems-check
node scripts/new-content.mjs component raft-state-machine
```

The generated MDX files start as drafts. Complete the frontmatter and body, then set `draft: false` to publish. For a new interactive component, import it into the simulation detail or lab page and add the model mapping. See `docs/FILE-STRUCTURE-INVENTORY.md` for the complete add / modify / delete map.

## Architecture

- Astro 5 content collections and static routes
- React 19 for interactive components
- React Three Fiber / Three.js for 3D models
- Monaco for code editing
- Pyodide WebAssembly in a browser Worker for Python
- D3 and ECharts for visualization utilities
- IndexedDB for the browser-local file vault and practice progress
- Cloudflare Workers static assets for deployment

## Deployment

Cloudflare Workers hosts the full application. Exactly one GitHub Actions workflow builds and deploys it to Cloudflare. Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets and follow `docs/DEPLOY-CLOUDFLARE.md`. Keep Cloudflare dashboard Git builds disabled if GitHub Actions performs deployment. The workflow preserves compatibility with the repository's SHA-256 Git object format.

## Runtime, privacy and safety

- JavaScript and TypeScript execute in a Worker to keep the UI responsive. A Worker is not a security sandbox; do not run untrusted code.
- Python uses a pinned Pyodide runtime loaded from jsDelivr on first use and needs a network connection for that first load.
- HTML/CSS previews use a sandboxed iframe.
- Java, C, C++, Go, Rust, SQL and Bash require a trusted compiler endpoint configured by the user in the workbench.
- `/files/` stores data in the browser profile only. Use its full backup/restore function when moving browsers. It does not upload to Cloudflare or sync to other devices.
- Large 3D models, videos and datasets should live in object storage/R2 and be referenced from content records rather than inflating Git with arbitrary gigabytes.

## Commands

```bash
npm install
npm run dev
npm run check
npm run build
npm run inventory
```
