# GitHub Pages — MCI landing page

GitHub Pages is the public introduction/entry point only. It does **not** build or host the Astro knowledge application. The full application remains on Cloudflare Workers.

## Configure the Cloudflare destination

1. Open `github-pages/app-config.js`.
2. Replace `https://YOUR-CLOUDFLARE-SUBDOMAIN` with the full public HTTPS URL of the deployed Cloudflare Worker/custom domain. Example format: `https://knowledge.example.com`.
3. Commit and push to `main`.
4. The GitHub Pages workflow publishes the landing page. Its primary calls then open the Cloudflare application.

Until the URL is configured, the landing page still renders normally; the workspace buttons explain that the destination needs configuration.

## Enable GitHub Pages

In GitHub: **Settings → Pages → Build and deployment → Source → GitHub Actions**.

Do not select **Deploy from a branch**. GitHub Pages must use the `Deploy MCI Landing Page to GitHub Pages` workflow. It uploads only `github-pages/`; Astro, MDX and the knowledge application are not built for Pages.

The workflow uses `actions/checkout@v7` for the repository checkout, `actions/upload-pages-artifact@v3` to package the static landing page, and `actions/deploy-pages@v4` to publish it. These are different actions with different responsibilities.
