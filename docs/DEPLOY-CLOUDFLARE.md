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

Push to `main`. The workflow validates, builds and deploys the `dist/` directory.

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


## Build-before-deploy safeguard

The Wrangler configuration now includes `build.command: npm run build`. This makes a direct `npx wrangler deploy` run the Astro production build before Wrangler uploads `./dist`. The same build step is therefore not duplicated in the GitHub Actions deploy workflow. The `npm run deploy` script delegates to Wrangler and uses this configured build command.

The supplied baseline did not include a `package-lock.json`, so the GitHub workflows use `npm install` rather than `npm ci`. After the first successful install, commit the generated `package-lock.json`; you can then switch the workflows to `npm ci` and enable npm caching for reproducible CI installs.

## Cloudflare dashboard settings

If deploying through Cloudflare Workers Builds, use:

- Build command: `npm install && npm run build` (or `npm run build` when dependencies are installed by the build environment).
- Deploy command: `npx wrangler deploy`.
- Production branch: `main`.

Do not configure the deploy command as only `npx wrangler deploy` while omitting the build step unless Wrangler is reading this repository's `build.command` configuration. This archive includes that safeguard.

For GitHub Actions deployment, configure repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Ensure the token has permission to deploy Workers. The workflow checks out the branch tip, installs dependencies, runs `astro check`, and deploys via Wrangler.
