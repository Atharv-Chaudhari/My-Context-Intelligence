# My Context Intelligence

A personal engineering knowledge environment built with Astro, React and MDX. The application is deployed to Cloudflare Workers Static Assets; GitHub Pages is a separate, polished public landing page that directs visitors to the Cloudflare application.

## Deployment roles

- **Cloudflare Workers:** the complete MCI application (Astro pages, notes, interactive components and labs).
- **GitHub Pages:** the responsive MCI introduction page in `github-pages/`, with managed light/dark themes and links into the Cloudflare app.

## Before publishing

1. Set the Cloudflare dashboard Build command to `bun run build` and Deploy command to `npx wrangler deploy`. See [Cloudflare deployment](docs/DEPLOY-CLOUDFLARE.md).
2. Put the public Worker/custom-domain URL in `github-pages/app-config.js`.
3. Set GitHub Pages source to **GitHub Actions**. See [GitHub Pages deployment](docs/DEPLOY-GITHUB-PAGES.md).

The rest of the Astro project and its existing knowledge content/components are preserved in this package.
