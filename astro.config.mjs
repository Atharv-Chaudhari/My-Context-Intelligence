import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import mdx from "@astrojs/mdx";
import tailwind from "@astrojs/tailwind";
import sitemap from "@astrojs/sitemap";

const site = process.env.SITE_URL;

export default defineConfig({
  ...(site ? { site } : {}),
  base: "/",
  integrations: [react(), mdx(), tailwind(), ...(site ? [sitemap()] : [])],
  output: "static",
  markdown: { shikiConfig: { theme: "github-dark" } }
});
