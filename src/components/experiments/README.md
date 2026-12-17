# Interactive experiment modules

Put one focused simulation per component in this folder. Keep the simulation model separate from the visual scene where practical.

A good experiment exposes:

- A clear model/state (e.g. current node, tentative distances, weights, activations).
- Controls to step, run, reset or adjust parameters.
- A visible representation of state changes, not just decorative animation.
- A short explanation of the mechanism and assumptions.
- A responsive viewport and readable light/dark presentation.

To register an experiment for note deep links, add its slug to the `experiment` enum in `src/content.config.ts`, then initialize/select it in the lab route or experiment registry. Add the component to `src/pages/lab/index.astro` and document its controls.
