# MCI 3D Concept Studio

The `/lab/` page now includes a browser-rendered 3D concept studio built with React Three Fiber and Three.js.

## Included experiments

- **Neural network:** Three layers of neurons and weighted-connection visual paths. The activation slider changes connection intensity and the speed/size of animated signal particles travelling between layers.
- **Vector space:** A 3D vector with component projections. X and Y sliders move its endpoint; orbit controls allow inspection from different angles.
- **Reinforcement-learning grid world:** A 3D grid with an agent, blocked cells and a goal. Use the directional pad to move the agent, inspect its state and reset the episode.

## Controls

- Drag inside the viewport to orbit the camera.
- Scroll to zoom.
- Use the experiment-specific sliders or directional pad to change the simulation.
- The scene background and grid contrast follow the global light/dark theme.

## TypeScript compatibility fix

The Drei `Stars` component does not accept a `color` prop in the installed type definitions. The workspace now uses only supported `Stars` properties (`radius`, `depth`, `count`, `factor`, `saturation`, `fade`, and `speed`). The unused `base` and `useFrame` callback parameter warnings have also been addressed.
