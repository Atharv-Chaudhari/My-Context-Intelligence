# Architecture

## Current base

- Astro: routing, static rendering and content collections.
- React islands: browser-interactive components.
- MDX: long-form technical notes with embedded demos.
- React Three Fiber / Three.js: 3D scenes.
- Monaco: code editor surface.
- Pyodide: Python runtime in WebAssembly in the browser.
- ECharts: interactive graph component.
- Mermaid and KaTeX: diagrams and mathematics.
- Cloudflare Workers Static Assets: hosting for the generated `dist/` output.

## Planned modular boundaries

```text
src/
  components/       reusable Astro and React UI
  content/notes/    MDX knowledge library
  layouts/          page shells
  pages/            routes
  styles/           global styling
  lib/              shared utilities (add as needed)
  modules/          future domain modules (add as needed)
public/
  media/            images, audio and video
  models/           glTF / GLB models
  textures/         textures and environment maps
```

## Future service boundaries

- Authentication: external identity provider or server-side auth integrated with the Cloudflare Worker.
- Structured data: Cloudflare D1 or an external database.
- Binary assets: Cloudflare R2.
- Durable collaboration and live sessions: Durable Objects or a dedicated realtime service.
- Remote execution: isolated execution service; never run arbitrary untrusted user code inside the public frontend Worker.
- AI integrations: server-side endpoints with secrets stored as Worker secrets, never in browser bundles.

Keep the content model and interactive components independent of the hosting provider so the deployment target can evolve without rewriting the UI.
