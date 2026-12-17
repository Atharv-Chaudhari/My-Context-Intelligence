# Automatic Cloudflare Workers deployment

This repository deploys the Astro application to Cloudflare Workers Static Assets using **GitHub Actions + Wrangler**. Every push to `main` runs Astro diagnostics, creates `dist/`, then deploys the Worker.

## 1. Create a Cloudflare API token

In Cloudflare Dashboard → My Profile → API Tokens, create a custom token with the minimum permissions needed to deploy Workers:

- Account → Workers Scripts → Edit
- Account → Account Settings → Read (if required by your account/token flow)

Restrict the token to the Cloudflare account that owns this Worker. Do not put the token in the repository, `.env` file, workflow YAML or source code.

## 2. Add GitHub repository secrets

Open GitHub repository → Settings → Secrets and variables → Actions → New repository secret. Add:

| Secret name | Value |
|---|---|
| `CLOUDFLARE_API_TOKEN` | The API token created above |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare account ID (Workers & Pages overview) |

## 3. Confirm Wrangler configuration

`wrangler.jsonc` is the deployment source of truth:

- Worker name: `my-context-intelligence`
- Static assets directory: `./dist`
- Compatibility date: set in the config
- Observability: enabled

The workflow passes `MCI_SITE_URL` into Astro as `SITE_URL` (optional) and executes `npm run build` before `npx wrangler deploy`. The build script runs `astro check && astro build`; if `MCI_SITE_URL` is unset, the sitemap integration is skipped rather than publishing a placeholder domain. Never point `assets.directory` at `src/`; Wrangler must receive the generated `dist/` directory.

## 4. Automatic deployment

Push to `main` or manually run **Build and deploy MCI to Cloudflare Workers** from GitHub → Actions. The workflow uses `actions/checkout@v7`, retaining compatibility with this repository's SHA-256 Git object format.

Check the GitHub Actions run for the build and deployment URL. The first deployment may create the Worker on `workers.dev`; add a custom domain later in Cloudflare Dashboard → Workers & Pages → your Worker → Settings → Domains & Routes.

## 5. Avoid duplicate deployment pipelines

This repository uses GitHub Actions + Wrangler as the single automatic deployment path. If Cloudflare Workers Builds Git integration is also configured to deploy on every push, disable its automatic production deployment (or disconnect that build trigger) to avoid two systems deploying the same Worker concurrently. Keep the Worker and its domain in Cloudflare.

GitHub Pages is separate: it publishes only the static entry/landing page from `github-pages/` using its own workflow. It does not build or host the Astro application.

## Local commands

```bash
npm install
npm run dev
npm run check
npm run build
npx wrangler login
npx wrangler deploy
```

## Security and runtime notes

- Never commit Cloudflare credentials. GitHub Actions secrets are injected only into the deploy step.
- JavaScript and Python playgrounds execute client-side. They are educational runtimes, not hardened multi-tenant code sandboxes.
- Static notes are public. This configuration does not add user authentication or private note storage.

## Git repository object format (SHA-256)

This repository uses Git's SHA-256 object format (sometimes mistakenly called "RSA-256"; RSA is a separate public-key cryptography algorithm). The GitHub Actions workflows use `actions/checkout@v7` with shallow checkout (`fetch-depth: 1`) and print `git rev-parse --show-object-format=storage` so the runner's actual checkout format is visible in the logs. Do not downgrade the checkout action or convert the repository format as a deployment workaround.

## Automatic deployment trigger

The `Build and deploy MCI to Cloudflare Workers` workflow runs on every push to `main` and can also be started from Actions → Build and deploy MCI to Cloudflare Workers → Run workflow. It installs dependencies, runs `npm run build` (which includes Astro checks), verifies `dist/index.html`, and deploys with Wrangler. There is no separate Validate/CI workflow.

The Cloudflare credentials must exist as repository Actions secrets named exactly `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. `MCI_SITE_URL` is an optional repository variable used for canonical URLs/sitemap generation.
