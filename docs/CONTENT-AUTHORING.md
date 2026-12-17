# MCI content authoring system

MCI content is organized as **notes (MDX) + reusable interactive components + experiment modules**. Keep explanation content separate from simulation implementation so notes remain easy to write and components can be reused.

## Where things go

- `src/content/notes/*.mdx` — knowledge notes, tutorials and engineering references.
- `src/components/` — reusable UI such as code editors, diagrams, equations and charts.
- `src/components/experiments/` — focused interactive experiment components (one concept per module).
- `public/media/` — diagrams, images, audio and video assets.
- `public/models/` — optimized 3D models (prefer glTF/GLB).
- `public/textures/` — textures and environment maps.
- `docs/` — authoring, architecture and deployment guides.

## Note metadata

Every note supports:

| Field | Purpose |
|---|---|
| `title`, `description` | Display name and search summary |
| `category`, `level`, `tags` | Navigation and discovery |
| `learningObjectives` | Observable outcomes for the reader |
| `prerequisites` | Concepts to understand first |
| `estimatedMinutes` | Reading estimate |
| `related` | Other note slugs for connected learning |
| `experiment` | Related playground: `none`, `dijkstra`, `inheritance`, `activation`, `neural-network`, `vectors`, `reinforcement-learning` |
| `draft` | Exclude work-in-progress notes from public release (wire draft filtering before using this flag for private content) |

Start from `NOTE-TEMPLATE.mdx`. Copy it into `src/content/notes/` and replace the sample content and metadata.

## Recommended note structure

1. Problem/question and concrete example
2. Intuition / mental model
3. Mechanism and state transitions
4. Mathematics and complexity
5. Implementation
6. Visual or runnable experiment
7. Trade-offs, edge cases and production applications
8. Knowledge checks
9. Related concepts

Do not force every heading into every note. Use the structure that helps explain the subject.

## Add a new interactive experiment

1. Create a focused component in `src/components/experiments/`.
2. Use React Three Fiber for spatial scenes; keep camera controls and scene lifecycle inside that component.
3. Separate algorithm/model state from rendering. Make the state inspectable (step, current node, distances, weights, activations, output).
4. Provide reset, step/run controls, labels and a short explanation of what the user should notice.
5. Ensure the scene works in both global themes and has a mobile fallback.
6. Import the experiment into a route or an MDX note using a client directive.
7. Add metadata to the note so it can be discovered from the library.

## Example MDX component pattern

```mdx
import CodePlayground from "../../components/CodePlayground";
import MermaidDiagram from "../../components/MermaidDiagram";
import MathBlock from "../../components/MathBlock";

<MermaidDiagram client:only="react" chart={`flowchart LR; A[Input] --> B[Transform]; B --> C[Output]`} />
<MathBlock client:only="react" expression="f(x)=\\sigma(wx+b)" />
<CodePlayground client:only="react" />
```

Keep interactive widgets small and purposeful. A note should still make sense if the reader skips the experiment.
