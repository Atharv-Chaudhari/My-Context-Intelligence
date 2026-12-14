import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import mdx from "@astrojs/mdx";
import tailwind from "@astrojs/tailwind";
import sitemap from "@astrojs/sitemap";

const isGitHubPages = process.env.DEPLOY_TARGET === "github-pages";

export default defineConfig({
  site: isGitHubPages ? "https://atharv-chaudhari.github.io" : (process.env.SITE_URL || "https://example.com"),
  base: isGitHubPages ? "/My-Context-Intelligence" : "/",
  integrations: [react(), mdx(), tailwind(), sitemap()],
  output: "static",
  markdown: { shikiConfig: { theme: "github-dark" } }
});