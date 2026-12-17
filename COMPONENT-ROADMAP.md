# MCI Component Roadmap

The workspace is organized around reusable, progressively richer learning components.

## Existing foundations

- Spatial knowledge graph built with React Three Fiber and Drei.
- MDX notes collection with validated metadata.
- Monaco JavaScript workbench with browser Worker execution.
- Pyodide Python playground.
- Mermaid architecture diagrams.
- KaTeX mathematical notation.
- ECharts parameter-driven visualizations.
- Dijkstra shortest-path simulator with step controls, visited state, tentative distances and final path highlighting.
- Java inheritance scene showing a base class, subclasses, inherited members and method override concepts.
- Activation function explorer with sigmoid, tanh, ReLU, Leaky ReLU and linear curves plus a live input/output marker.
- Shared theme system for dark and light appearances.

## Next component families

1. **3D explainers:** attention heads, Q/K/V flow, transformer blocks, neural-network forward/backpropagation, distributed systems and robotics scenes.
2. **Notebook blocks:** editable code, expected output, reset state, step-by-step execution and saved experiments.
3. **Concept simulators:** sliders and controls for probability, optimization, reinforcement learning, queueing and graph algorithms.
4. **Media lessons:** synchronized video, transcript, diagrams and checkpoints.
5. **Knowledge relations:** backlinks, prerequisites, topic graph filters and cross-note references.
6. **Progressive learning paths:** prerequisites, milestones and practical challenges without turning the workspace into an LMS.

Prefer small independent components and explicit data contracts. Keep the main workspace fast and load heavyweight experiences only when the user opens them.
