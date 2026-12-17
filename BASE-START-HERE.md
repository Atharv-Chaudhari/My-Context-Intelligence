# My Context Intelligence — Workspace Edition

This archive updates the MCI frontend into an interactive engineering learning environment:

- 3D spatial knowledge map with selectable domains and orbit controls.
- Shared, persistent light/dark appearance.
- MDX technical notes library with search.
- Monaco JavaScript workbench with browser Worker execution.
- Pyodide Python playground, Mermaid diagrams, KaTeX and interactive ECharts.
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

Cloudflare Workers Builds should use `bun run build` as the Build command and `npx wrangler deploy` as the Deploy command. GitHub Pages remains a separate landing page; set its Cloudflare destination in `github-pages/app-config.js`.

## Validation note

The TypeScript/TSX source syntax was checked while preparing this archive. A full Astro build could not be completed in this environment because dependency installation timed out. Run `bun install`, `bun run check` and `bun run build` locally or in CI before deploying.

Authentication, private content, cloud note sync, remote execution, GPU jobs and AI provider integrations are not included as completed services.
