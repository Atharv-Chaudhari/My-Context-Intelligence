# My Context Intelligence — Base Version

This archive is a replacement-ready starter baseline for the repository. It contains the Astro + React + MDX application foundation, interactive lab components, sample notes and Cloudflare Workers static-asset deployment setup.

## Before replacing your repository

1. Download or clone your current repository and keep a backup branch.
2. Extract this archive into a clean working copy.
3. Review the file list and merge any repository-specific files you want to preserve (license, existing notes, assets, README history, etc.).
4. Commit the baseline to a new branch first; do not overwrite your only copy without a backup.

## Commands

```bash
npm install
npm run dev
npm run check
npm run build
npm run deploy
```

See `README.md`, `docs/ARCHITECTURE.md`, `docs/DEPLOY-CLOUDFLARE.md` and `SECURITY.md`.

## Honest implementation status

The base includes working component implementations in source, but it has not been dependency-installed or build-tested in this generated archive. Treat the first local `npm install` + `npm run check` + `npm run build` as the validation gate before deployment. Authentication, private content, persistent cloud storage, remote execution, GPU jobs and AI provider integrations are extension points, not completed services.


### Deployment fix in this revision
Wrangler now runs `npm run build` before deployment through `wrangler.jsonc`. GitHub Actions no longer assumes a lockfile exists, so the initial workflow uses `npm install`. Commit the generated `package-lock.json` after your first install for reproducible future builds.
