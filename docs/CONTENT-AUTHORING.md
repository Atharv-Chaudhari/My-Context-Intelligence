# MCI content authoring system

MCI separates **content records**, **interactive React components**, and **static assets**. A topic can have a technical note, a simulation, a coding challenge, and supporting resources without duplicating the page layout.

## Content collections

- `src/content/notes/*.mdx` — deep technical notes and explanations.
- `src/content/simulations/*.mdx` — interactive model metadata, learning objectives, missions, quiz questions, references and model guide.
- `src/content/challenges/*.mdx` — problem statements, difficulty, tags, examples, constraints, hints and starter code.
- `src/content/projects/*.mdx` — project records and engineering decisions.
- `src/content/resources/*.mdx` — lessons, courses, cheatsheets, videos, datasets, diagrams, flashcards, snippets, worksheets, articles, references and structured quizzes.

Every collection is validated in `src/content.config.ts`. Use `draft: true` while editing. Set `draft: false` to publish. Each collection has a static route generated from the content ID.

## Template catalogue

The `templates/` directory contains a template for every supported content type. The recommended scaffold command is:

```bash
node scripts/new-content.mjs note distributed-tracing
node scripts/new-content.mjs simulation consensus-protocol
node scripts/new-content.mjs challenge sliding-window-maximum
node scripts/new-content.mjs project local-first-search
node scripts/new-content.mjs lesson distributed-consensus
node scripts/new-content.mjs course systems-engineering
node scripts/new-content.mjs cheatsheet sql-window-functions
node scripts/new-content.mjs video transformer-walkthrough
node scripts/new-content.mjs dataset clickstream-events
node scripts/new-content.mjs diagram agent-runtime-flow
node scripts/new-content.mjs flashcards operating-systems
node scripts/new-content.mjs snippet retry-with-backoff
node scripts/new-content.mjs worksheet tcp-investigation
node scripts/new-content.mjs quiz operating-systems-check
node scripts/new-content.mjs component raft-state-machine
```

Resource-like types are generated into `src/content/resources/` and receive a `type` field so the shared resource catalogue can filter them. A `component` is generated under `src/components/experiments/`; it must then be imported into a route or registered in the simulation detail route.

## Simulation metadata

A simulation supports:

| Field | Purpose |
|---|---|
| `title`, `description` | Catalogue title and summary |
| `category`, `subtopic` | Subject and nested topic grouping |
| `model` | Selects a visualizer; new values must be added to the schema and component registry |
| `level`, `estimatedMinutes`, `tags` | Discovery and filtering |
| `learningObjectives`, `prerequisites` | What learners should know and learn |
| `missions` | Guided investigation prompts |
| `questions` | Four-option quiz items with answer index and explanation |
| `references` | Textbook, paper, standard or official documentation sources |
| `related` | Related note or simulation IDs |
| `featured`, `draft` | Homepage placement and publication status |

The reusable simulation page provides the experiment, explanation, missions, knowledge check, related concepts and share/fullscreen/worksheet controls. Dedicated components are used for sorting, Dijkstra and 3D systems; `ModelVisualizers.tsx` provides focused parameter models for gradient descent, queueing, network latency, probability, linear algebra, database indexing, neurons, graph traversal, dynamic programming, hashing, cache replacement, token-bucket rate limiting, consensus elections and transaction isolation.

## Note metadata

Notes support title, description, category, level, tags, learning objectives, prerequisites, estimated reading time, related concepts, an optional experiment link and draft status. Use `templates/notes/NOTE-TEMPLATE.mdx` as the starting point.

## Add a new interactive experiment

1. Create a focused component in `src/components/experiments/` (or scaffold one with the `component` command).
2. Separate model state from rendering. Make important state inspectable.
3. Provide controls, reset/step behaviour, labels, a short explanation and explicit assumptions.
4. Ensure responsive behaviour and theme compatibility.
5. Register the component in `src/pages/simulations/[...slug].astro` or `src/pages/lab/index.astro`.
6. If the simulation uses a new model key, add it to the `model` enum in `src/content.config.ts`.
7. Add a simulation MDX entry and document the controls, mathematical model, limitations and references.

## Example MDX component pattern

```mdx
import MermaidDiagram from "../../components/MermaidDiagram";
import MathBlock from "../../components/MathBlock";

<MermaidDiagram client:only="react" chart={`flowchart LR; A[Input] --> B[Transform]; B --> C[Output]`} />
<MathBlock client:only="react" expression="f(x)=\\sigma(wx+b)" />
```

## Browser file vault versus repository authoring

`/files/` is a browser-local IndexedDB workspace for personal working files and imported assets. It can create templates, edit text, upload, rename, delete, download and export/restore a full JSON backup including binary data. It does not modify GitHub or publish pages. Use the repository generator for content that should appear in the deployed site.

## Assets

- `public/media/` — images, audio, video and downloadable material.
- `public/models/` — optimized glTF/GLB 3D models.
- `public/textures/` — texture and environment maps.
- `public/workers/` — worker scripts. Do not include secrets.

Large files should be stored in object storage/R2 and referenced by URL rather than committed as multi-gigabyte Git assets. This keeps clones, builds and deployments practical.
