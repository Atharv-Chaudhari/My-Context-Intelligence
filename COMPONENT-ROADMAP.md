# Component roadmap

The baseline is a personal knowledge workspace. Add capabilities as independent components and embed them in MDX notes.

| Need | Suggested tool | Integration idea |
|---|---|---|
| Interactive charts | ECharts / Plotly | React component with data props |
| Custom data graphics | D3 | React SVG/canvas component |
| Python snippets | Pyodide | Browser Python runner |
| Full notebook UI | JupyterLite | Deploy as a separate static app and embed |
| 3D scenes | React Three Fiber + Drei | Lazy-loaded React island |
| Animation timelines | GSAP | Component-scoped timeline |
| Mathematical animation | Manim | Render MP4/WebM and embed |
| Equations | KaTeX | MDX component |
| Diagrams | Mermaid | MDX component |
| Video | HTML video / trusted embeds | Reusable media component |
| Audio | HTML audio / wavesurfer.js | Reusable media component |

## Content principle
A note is the canvas. A note can combine prose, equations, images, video, diagrams, executable code and interactive visual components. Avoid turning this into course enrolment, quiz, grading or LMS workflows.
