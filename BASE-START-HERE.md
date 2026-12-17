# My Context Intelligence — Workspace Edition

This archive updates the MCI frontend into an interactive engineering learning environment:

- 3D spatial knowledge map with selectable domains and orbit controls.
- Shared, persistent light/dark appearance.
- MDX technical notes library with search.
- Monaco JavaScript workbench with browser Worker execution.
- Pyodide Python playground, Mermaid diagrams, KaTeX and interactive ECharts.
- Step-through Dijkstra graph, Java inheritance class hierarchy and live activation-function curve experiments.
- Structured MDX authoring metadata: objectives, prerequisites, estimated reading time, related notes and experiment links.
- GitHub Actions + Wrangler automatic Cloudflare deployment on pushes to `main`.
- Responsive layouts for desktop, tablet and mobile.

## Before replacing your repository

1. Back up your current repository or create a branch.
2. Extract the archive into the repository root (the ZIP contents are already at project root).
3. Review any personal notes, media, models or custom files that were added after the source archive. Merge those into the updated project before pushing.
4. Install dependencies and run the validation commands below.

## Commands

```bash
bun install
bun run dev
bun run check
bun run build
```

Add the GitHub Actions repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Pushes to `main` then run the Wrangler deployment workflow. Optionally set the Actions variable `MCI_SITE_URL` to the public Cloudflare URL. Disable Cloudflare Workers Builds automatic Git deployment if you use the GitHub Actions workflow, so only one system deploys the Worker. GitHub Pages remains a separate landing page; set its Cloudflare destination in `github-pages/app-config.js`.

## Validation note

The new TSX component passed a TypeScript transpilation syntax check. A full Astro type-check and production build could not be completed in this environment because dependency installation timed out. Run `bun install`, `bun run check` and `bun run build` locally or let the GitHub Actions workflow run before deploying.

Authentication, private content, cloud note sync, remote execution, GPU jobs and AI provider integrations are not included as completed services. See `NOTE-TEMPLATE.mdx` and `docs/CONTENT-AUTHORING.md` before adding a large note collection.
