# My Context Intelligence

An extensible personal engineering knowledge workspace: technical notes, executable examples, browser-based code runners, interactive visualizations and immersive 3D experiments.

This base is built with **Astro + React + MDX** and configured for **Cloudflare Workers Static Assets**. GitHub remains the source-control and CI/CD home; Cloudflare serves the deployed application. The GitHub workflows use `actions/checkout@v7`, which supports SHA-256 Git repositories.

## Quick start

Requirements: Node.js 22 LTS and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Astro (usually `http://localhost:4321`).

## Validate and build

The workflows currently use `npm install` so the repository can build even before a lockfile is committed. After your first successful local install, commit `package-lock.json` and you can switch the workflows to `npm ci` for reproducible installs.

```bash
npm run check
npm run build
```

## Deploy to Cloudflare Workers

```bash
npx wrangler login
npm run deploy
```

For automatic GitHub deployment, add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as GitHub Actions secrets. Push to `main`; see `.github/workflows/deploy-cloudflare.yml` and `docs/DEPLOY-CLOUDFLARE.md`.

## What's included

- Astro routing and layouts
- React interactive islands
- MDX knowledge-note collection and dynamic note routes
- Three.js / React Three Fiber 3D scene seed
- Monaco-based JavaScript editor playground
- Pyodide browser Python playground
- ECharts interactive chart
- Mermaid diagrams and KaTeX mathematics
- Tailwind styling and responsive page shell
- Cloudflare Workers static-assets configuration
- GitHub Actions validation and deployment workflows
- Architecture, deployment and security documentation

## Add a note

Create an `.mdx` file in `src/content/notes/`. Follow the frontmatter schema in `src/content.config.ts`. Existing sample note demonstrates embedding interactive components.

## Project structure

```text
src/
  components/       reusable Astro and React components
  content/notes/    MDX technical notes
  layouts/          shared page layouts
  pages/            routes: home, library, lab, about
  styles/           global styles
public/
  media/            media assets
  models/           GLB / glTF models
  textures/         textures and environment maps
.github/workflows/  validation and Cloudflare deployment
wrangler.jsonc      Cloudflare Workers static asset config
```

## Architecture direction

Keep browser execution (Pyodide, JavaScript, SQL/WASM, notebook UI) separate from remote execution (Docker, GPU, Spark, Kubernetes). Remote execution must use isolated compute infrastructure and authenticated APIs. Add server-side authentication, D1/R2 bindings and protected routes only when those requirements are implemented.

## Important status and limitations

This is a **base version**, not a fully implemented production platform. The existing 3D scene is a lightweight animated seed, not a full character-runner game. The current Python and JavaScript playgrounds are browser-side foundations. Authentication, private content authorization, database persistence, cloud sync, remote execution, GPU workloads and AI integrations are not configured.

The archive has not been dependency-installed or build-tested in this environment. Run `npm install`, `npm run check` and `npm run build` locally before deployment. Do not treat the presence of a deployment workflow as proof that Cloudflare credentials or account configuration are ready.

Read `BASE-START-HERE.md`, `docs/ARCHITECTURE.md`, `docs/DEPLOY-CLOUDFLARE.md` and `SECURITY.md` before deploying.


## GitHub Pages (optional parallel deployment)

The repository includes `.github/workflows/deploy-github-pages.yml`. In GitHub, open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**. Do not use “Deploy from a branch”: that invokes Jekyll against the Astro source tree and can report YAML front-matter errors for `.astro` files. The Pages workflow builds Astro into `dist/` with the repository base path `/My-Context-Intelligence/`.

## Cloudflare deployment diagnostics

The Cloudflare workflow builds and validates the site before running `npx wrangler deploy --log-level debug` directly. This prints the underlying Wrangler error instead of only the wrapper action's generic `npx` exit code. Set the GitHub Actions secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.


## Deployment targets

This project supports two static deployment targets from the same source:

- **Cloudflare Workers (Git integration):** in Workers & Pages → your Worker → Settings → Builds, set the root directory to `/`, the build command to `npm run build`, and the deploy command to `npx wrangler deploy`. Cloudflare must build before running Wrangler so that `./dist` exists.
- **GitHub Pages:** set Repository Settings → Pages → Source to **GitHub Actions** (not Deploy from a branch). The `deploy-github-pages.yml` workflow builds with `DEPLOY_TARGET=github-pages` and publishes `dist/` as a Pages artifact.

GitHub Pages uses the project base path `/My-Context-Intelligence/`; Cloudflare uses `/`. Internal navigation and public asset references should use `import.meta.env.BASE_URL`.

The optional `.github/workflows/deploy-cloudflare.yml` is manual-dispatch only. Do not run it when using Cloudflare's native Git integration; that integration is the normal Cloudflare deployment owner.
