# Deploy My Context Intelligence to Cloudflare Workers

Cloudflare Workers Static Assets hosts the complete Astro application. Astro builds the workspace, notes and interactive labs into `dist/`; Wrangler publishes that directory as Worker assets.

## Cloudflare Dashboard Git integration

The intended deployment path for this repository is Cloudflare Workers Builds connected to GitHub.

Set the following in **Cloudflare Dashboard → Workers & Pages → your Worker → Settings / Builds** (labels may vary slightly by dashboard version):

- Root directory: `/`
- Production branch: `main`
- Build command: `bun run build`
- Deploy command: `npx wrangler deploy`

The build command runs `astro check && astro build` and creates `dist/`. `wrangler.jsonc` points to `./dist`. Do not change the assets directory to `src/` or omit the build command; Wrangler cannot deploy a directory that has not been generated.

## Local development

```bash
bun install
bun run dev
bun run check
bun run build
```

## Optional manual deployment

```bash
npx wrangler login
bun run build
npx wrangler deploy
```

The Worker is named `my-context-intelligence` in `wrangler.jsonc`. The first deployment provides a `workers.dev` URL, subject to account settings. Add a custom domain from Cloudflare Dashboard → Workers & Pages → your Worker → Settings → Domains & Routes.

## Deployment separation

- Cloudflare hosts the complete MCI application.
- GitHub Pages hosts only the separate introduction page in `github-pages/`.
- `.github/workflows/deploy-cloudflare.yml` is manual-only, so it does not compete with Cloudflare's native Git integration.
- `.github/workflows/ci.yml` validates the Astro project on GitHub Actions.

## Current limitations

- Browser Python uses Pyodide; packages and system-level capabilities differ from native Python.
- JavaScript examples run in a dedicated browser Worker. This is a personal learning playground, not a hostile-code sandbox or server-side execution service.
- Docker, unrestricted shell, GPU training and distributed workloads need a separate execution service.
- Authentication, database-backed note sync and private-content authorization are not configured. Static files are public.
