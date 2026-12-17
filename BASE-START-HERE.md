# My Context Intelligence — replacement and deployment guide

This archive contains the complete Astro + React MCI engineering atlas. It keeps one deployment workflow only: GitHub Actions builds the static site and deploys it to Cloudflare Workers with Wrangler.

## Replace the repository contents

1. Back up your current repository or create a branch.
2. Extract the ZIP at the repository root, replacing the old project files. Keep the existing `.git/` directory; it is not part of the ZIP.
3. Preserve any personal assets or notes you added after the archive was prepared, and merge them into `src/content/` or `public/`.
4. Run the commands below before pushing.

```bash
npm install
npm run check
npm run build
npm run inventory
```

## Cloudflare deployment

Add these GitHub Actions repository secrets:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

Optionally add the repository variable `MCI_SITE_URL` with the canonical public URL. Pushes to `main` run `.github/workflows/deploy-cloudflare.yml`. This is the only workflow in the archive. Disable Cloudflare dashboard Git-based automatic builds if GitHub Actions is your deployment controller, to avoid duplicate deployments.

The checkout action is kept compatible with the repository's SHA-256 Git object format. Do not convert the repository to SHA-1 as a deployment workaround.

## Important storage distinction

`/files/` is a browser-local IndexedDB vault. It can create folders, edit files, import assets, apply templates, rename/delete/download and backup/restore binary files. It does not write to GitHub, publish pages or synchronize between browsers. To publish content, use `node scripts/new-content.mjs <type> <slug>` and commit the generated file under `src/content/`.

## Runtime limitations

- JavaScript and TypeScript run in a browser Worker for UI responsiveness; this is not a hardened security sandbox.
- Python runs through Pyodide in a browser Worker and requires a network connection for its first runtime download.
- HTML/CSS preview runs in a sandboxed iframe.
- Java, C, C++, Go, Rust, SQL and Bash require a compiler endpoint you explicitly configure.
- The practice arena runs JavaScript sample tests locally; it is not a hidden-test judge or global leaderboard.
- Large media, 3D models and datasets should be stored in object storage/R2 and referenced by URL rather than added as arbitrary gigabytes to Git.

See `README.md`, `docs/FILE-STRUCTURE-INVENTORY.md`, `docs/CONTENT-AUTHORING.md` and `docs/DEPLOY-CLOUDFLARE.md` for the complete map and operating details.
