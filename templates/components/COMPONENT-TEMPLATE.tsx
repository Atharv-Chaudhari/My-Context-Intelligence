import { useState } from 'react';

/**
 * MCI reusable interactive component template.
 * Keep state local, expose meaningful controls, and document model assumptions.
 */
export default function NewInteractiveComponent() {
  const [value, setValue] = useState(0);
  return (
    <section className="mci-experiment">
      <header>
        <p>INTERACTIVE EXPERIMENT</p>
        <h2>Component title</h2>
      </header>
      <label>
        Parameter
        <input type="range" min={0} max={100} value={value} onChange={(event) => setValue(Number(event.target.value))} />
      </label>
      <output>{value}</output>
      <p>Explain what this value represents and what the simplified model leaves out.</p>
    </section>
  );
}
