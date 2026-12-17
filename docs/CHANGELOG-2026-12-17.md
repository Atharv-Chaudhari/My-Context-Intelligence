# MCI rebuild — 17 December 2026

## Platform structure

- Reworked the information architecture around a subject-first simulation catalogue, nested subject/subtopic views, a searchable knowledge library, resource hub, coding practice arena, educator studio, request flow, concept constellation and integrated file vault.
- Added 8 interactive model entries: dynamic programming, hash collisions, LRU cache, token-bucket rate limiting, simplified leader election, transaction isolation, graph traversal comparison and queue stability/capacity planning.
- Added focused interactive visualizers for those mechanisms.
- Added reusable quiz rendering for resource records and connected mission progress to the shared local progress component.

## Authoring and files

- Repaired the simulation MDX template; it now generates valid content frontmatter and explanatory sections rather than a copied route implementation.
- Added generic worksheet and quiz templates and CLI commands.
- Extended the resource schema with structured questions, learning objectives and prerequisites.
- Added a generated repository inventory covering routes, root files, content, components, templates, scripts, public assets and docs.
- Extended the browser-local Files vault with quiz and worksheet templates. It continues to support folders, upload, rename, delete, edit, download and full backup/restore.

## Reported diagnostics

- Narrowed the browser Worker message union before adding messages to the `Log[]` state, preventing the `kind: "done"` message from being passed as a log entry.
- Removed unused Three.js and `useFrame` imports from the systems simulator.
- Kept the TypeScript package import as a default import.
- Corrected the virtual-page mapping used by the paging visualizer and removed the fractional playback speed that could produce non-integer array indexes.

## Deployment

- Removed the GitHub Pages landing-page deployment and all GitHub Pages files.
- Retained exactly one workflow: `.github/workflows/deploy-cloudflare.yml`.
- Preserved the SHA-256 Git checkout compatibility and Wrangler static-asset deployment.

## Current content inventory

- 49 technical notes
- 21 interactive simulation entries
- 24 authored coding challenges
- 5 reusable resource records
- 16 reusable templates (15 MDX + 1 TSX)

## Validation

- All 16 content/component generator types passed smoke tests.
- 20 TS/TSX source files passed TypeScript transpilation syntax checks with zero syntax diagnostics.
- All content and MDX template frontmatter parsed successfully; zero YAML/frontmatter errors.
- Package JSON and deployment workflow YAML parsed successfully.
- Exactly one GitHub Actions workflow remains.
- A full `astro check` and production build were not run: dependency installation timed out in the build environment. Do not treat syntax/frontmatter validation as a substitute for the full Astro type-check and build.

## Build-log repair follow-up

- Restored the opening Astro frontmatter delimiter in all affected route files; the missing delimiter caused Astro to parse imports, collection queries and TypeScript frontmatter as template markup, producing a large cascade of misleading diagnostics.
- Kept `SiteNav.astro` as a markup-only component (no frontmatter block).
- Removed the impossible `phase === 'leader'` comparison from the Raft vote button's disabled expression.
- Removed unused bindings in the concept constellation and the duplicate `quiz` schema enum value.
- Added a draft project template so the `projects` content collection is present in Git checkouts.
- Full `npm run build` remains unverified in this environment because npm dependency installation timed out and the offline cache does not contain the required Astro packages.

## Build-log repair follow-up 2

- Removed the duplicate `MissionChecklist` import from the simulation detail route.
- Added the missing statement separator after reordering visible simulation cards in the simulation catalogue filter.
- Removed the unused `i` callback parameter from the home-page category cards and the unused `topics` binding from the challenge catalogue.
- Renamed the underscore-prefixed project template to `project-template.mdx`; Astro's content glob intentionally excludes underscore-prefixed files, so this creates a real (draft-only) collection entry and avoids the empty-directory warning.
- Confirmed the duplicate import is gone, the missing separator is present, every route has valid frontmatter (except the intentionally markup-only `SiteNav.astro`), and exactly one Cloudflare workflow remains.
- Full `npm run build` could not be executed here: `npm install --no-audit --no-fund` again exceeded the environment's 300-second limit. The changes above are source-level repairs, not a claim of a successful production build.
