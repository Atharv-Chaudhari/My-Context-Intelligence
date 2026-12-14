import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import mdx from "@astrojs/mdx";
import tailwind from "@astrojs/tailwind";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: process.env.SITE_URL || "https://example.com",
  base: "/",
  integrations: [react(), mdx(), tailwind(), sitemap()],
  output: "static",
  markdown: { shikiConfig: { theme: "github-dark" } }
});
