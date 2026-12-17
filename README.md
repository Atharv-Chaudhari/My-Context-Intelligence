# My Context Intelligence

MCI is a personal engineering learning environment: a spatial knowledge map, a technical notes library, and a hands-on playground for code and visual experiments.

## Experience map

- **Workspace (`/`)** — an interactive React Three Fiber knowledge graph. Orbit the scene, select a domain, inspect its learning threads, search domains, and jump into notes or experiments. Light and dark themes are supported and remembered locally.
- **Notes (`/library/`)** — MDX-based technical notes with category, level and tags. Each note links back into the playground.
- **Playground (`/lab/`)** — Monaco JavaScript workbench with a dedicated browser Worker, Pyodide Python execution, Mermaid diagrams, KaTeX mathematics and parameter-driven ECharts visualizations.
- **Architecture (`/about/`)** — content and component structure plus local development commands.

## Deployment roles

- **Cloudflare Workers Static Assets:** hosts the complete Astro application and its interactive experiences.
- **GitHub Pages:** hosts only the separate public introduction/entry page in `github-pages/`; it links to the Cloudflare application.

## Cloudflare build configuration

In Cloudflare Workers Builds, use:

- Root directory: `/`
- Build command: `bun run build`
- Deploy command: `npx wrangler deploy`
- Production branch: `main`

The Astro build creates `dist/`, which is served by the `assets.directory` setting in `wrangler.jsonc`.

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

Create an `.mdx` file in `src/content/notes/` with this frontmatter:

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
