# My Context Intelligence

MCI is a personal engineering learning environment: a spatial knowledge map, a technical notes library, and a hands-on playground for code and visual experiments.

## Experience map

- **Workspace (`/`)** — an interactive React Three Fiber knowledge graph. Orbit the scene, select a domain, inspect its learning threads, search domains, and jump into notes or experiments. Light and dark themes are supported and remembered locally.
- **Notes (`/library/`)** — MDX-based technical notes with category, level and tags. Each note links back into the playground.
- **Playground (`/lab/`)** — 3D concept studio, step-through Dijkstra shortest-path execution, Java inheritance hierarchy, activation-function curves, Monaco JavaScript workbench, Pyodide Python execution, Mermaid diagrams, KaTeX mathematics and live charts.
- **Architecture (`/about/`)** — content and component structure plus local development commands.

## Deployment roles

- **Cloudflare Workers Static Assets:** hosts the complete Astro application and its interactive experiences.
- **GitHub Pages:** hosts only the separate public introduction/entry page in `github-pages/`; it links to the Cloudflare application.

## Automatic Cloudflare deployment

GitHub Actions deploys the application to Cloudflare Workers on every push to `main`. Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as repository Actions secrets. Follow `docs/DEPLOY-CLOUDFLARE.md`. The `Deploy to Cloudflare Workers` workflow reports the Git object format, installs dependencies, runs Astro checks, builds production assets, verifies `dist/index.html`, and deploys with Wrangler. The separate `Validate` workflow checks but does not deploy. Keep Cloudflare Dashboard Git builds disabled to avoid duplicate deployments.

## GitHub Pages

1. Set repository Pages source to **GitHub Actions**.
2. Set the actual Cloudflare application URL in `github-pages/app-config.js`.
3. Push changes to `main`; the Pages workflow publishes only `github-pages/`.

## Local development

```bash
bun install
bun run dev
bun run check
bun run build
```

## Add a note

Copy `NOTE-TEMPLATE.mdx` into `src/content/notes/` and adapt its sections and metadata. The template includes learning objectives, prerequisites, reading time, related-note slugs and a linked experiment. See `docs/CONTENT-AUTHORING.md` for the full content model. A minimal frontmatter example is:

```yaml
---
title: "A new technical concept"
description: "What this note explains."
category: "Machine Learning"
level: "Intermediate"
tags: ["ml", "systems", "experiments"]
---

## The core idea

Explain the mechanism, add examples, and connect it to related topics.
```

## Important runtime notes

- JavaScript examples execute inside a dedicated browser Worker, separate from the page's main UI thread. This is a learning playground, not a server-side execution service.
- Python uses Pyodide in the browser; the initial runtime load may take a moment.
- Keep large 3D models and media under `public/models/`, `public/textures/` and `public/media/` and load them only in the components that need them.
