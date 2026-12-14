# Deploy My Context Intelligence to Cloudflare Workers

This starter uses Astro's static output and Cloudflare Workers Static Assets. It is intentionally deployable without a server adapter: the current notes, 3D scene, browser code playgrounds, charts and media are delivered as static assets, while execution happens in the browser.

Cloudflare recommends Workers for new projects. Astro's official guide: https://docs.astro.build/en/guides/deploy/cloudflare/

## 1. Local setup

Requirements: Node.js 22 LTS and npm.

```bash
npm install
npm run dev
npm run check
npm run build
```

## 2. Deploy manually

1. Create or select a Cloudflare account.
2. Create an API token with permission to edit Workers.
3. Set the account ID and authenticate Wrangler, or configure the environment variables below.
4. Run:

```bash
npx wrangler login
npm run deploy
```

The first deployment creates the Worker named `my-context-intelligence` and provides a `workers.dev` URL, subject to your account settings.

## 3. Deploy automatically from GitHub

In GitHub repository Settings → Secrets and variables → Actions, add:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

Push to `main`. The workflow uses `actions/checkout@v7` (required for this repository’s SHA-256 Git object format), installs dependencies with `npm install`, validates Astro, builds the site, verifies that `dist/` exists, and deploys it. The build step must complete before Wrangler deploys because `wrangler.jsonc` points to `./dist`.

The repository currently has no committed `package-lock.json`, so CI uses `npm install` and does not enable setup-node dependency caching. After running `npm install` locally and committing the generated lockfile, you can change CI to `npm ci` and enable npm caching.

## 4. Custom domain

In Cloudflare Dashboard → Workers & Pages → your Worker → Settings → Domains & Routes, add a domain or subdomain that is managed by Cloudflare DNS.

## 5. Moving from static to server-rendered routes later

The current project is static-first. When you add protected server routes, sessions, database bindings or server-side APIs, add the Astro Cloudflare adapter following the current official guide. Do not assume that a client-side login screen protects static files. Private content must be fetched through authenticated server routes or a separately secured storage/API layer.

Official guide: https://docs.astro.build/en/guides/deploy/cloudflare/

## 6. Current limitations

- Browser Python uses Pyodide; packages and system-level capabilities differ from native Python.
- JavaScript execution is intended for trusted personal snippets. Do not execute untrusted code in the main application context.
- Docker, unrestricted shell, GPU training and distributed workloads need a separate execution service.
- No authentication, database, cloud note sync or private-content authorization is configured in this base.


### GitHub Pages is a separate build target

If also publishing the GitHub Pages landing page, set **Settings → Pages → Source → GitHub Actions**. Do not select branch-based Jekyll publishing. The Pages workflow publishes only the standalone `github-pages/` landing page; it does not run the Astro build.

The Cloudflare workflow invokes Wrangler directly with debug logging. If deployment fails, inspect the Wrangler error above the exit code; common causes include an invalid API token, missing account ID, insufficient token permissions, or a Worker-name conflict.


## Cloudflare Workers Builds (Git integration)

The Cloudflare dashboard build configuration must build Astro before Wrangler deploys the static assets. Use these settings:

- Root directory: `/`
- Production branch: `main`
- Build command: `bun run build`
- Deploy command: `npx wrangler deploy`

`bun run build` runs `astro check && astro build` and creates `dist/`. `wrangler.jsonc` points Workers Static Assets at `./dist`; do not change that directory to a source folder. If Cloudflare runs only `npx wrangler deploy` without the build command, deployment fails because `dist/` has not been generated.

GitHub Pages is a separate landing page under `github-pages/`; it is not a second Astro deployment. The Cloudflare app remains served from the Worker/custom domain.
