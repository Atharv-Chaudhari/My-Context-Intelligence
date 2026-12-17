import { Canvas } from '@react-three/fiber';
import { Html, Line, OrbitControls } from '@react-three/drei';
import { useEffect, useMemo, useState } from 'react';

type Mode = 'dijkstra' | 'bfs' | 'sorting' | 'inheritance' | 'activation';
type Point = [number, number, number];
type GraphNode = { id: string; label: string; position: Point };
type GraphEdge = { from: string; to: string; weight: number };
type Snapshot = { current: string | null; visited: string[]; distances: Record<string, number>; previous: Record<string, string | null> };

const graphNodes: GraphNode[] = [
  { id: 'A', label: 'Start', position: [-3.2, 0.4, 0] },
  { id: 'B', label: 'B', position: [-1.7, 1.65, 0.25] },
  { id: 'C', label: 'C', position: [-1.6, -1.25, -0.2] },
  { id: 'D', label: 'D', position: [0.15, 2.0, 0] },
  { id: 'E', label: 'E', position: [0.15, -0.65, 0.3] },
  { id: 'F', label: 'F', position: [1.9, 1.05, -0.2] },
  { id: 'G', label: 'Goal', position: [3.25, -0.1, 0] },
];
const graphEdges: GraphEdge[] = [
  { from: 'A', to: 'B', weight: 4 }, { from: 'A', to: 'C', weight: 2 },
  { from: 'B', to: 'C', weight: 1 }, { from: 'B', to: 'D', weight: 5 },
  { from: 'B', to: 'E', weight: 3 }, { from: 'C', to: 'E', weight: 4 },
  { from: 'D', to: 'F', weight: 2 }, { from: 'E', to: 'F', weight: 1 },
  { from: 'E', to: 'G', weight: 7 }, { from: 'F', to: 'G', weight: 3 },
];

function makeDijkstraSteps() {
  const distances: Record<string, number> = Object.fromEntries(graphNodes.map(n => [n.id, Infinity]));
  const previous: Record<string, string | null> = Object.fromEntries(graphNodes.map(n => [n.id, null]));
  const visited = new Set<string>();
  distances.A = 0;
  const steps: Snapshot[] = [{ current: null, visited: [], distances: { ...distances }, previous: { ...previous } }];
  while (visited.size < graphNodes.length) {
    const current = graphNodes.map(n => n.id).filter(id => !visited.has(id)).sort((a, b) => distances[a] - distances[b])[0];
    if (!current || distances[current] === Infinity) break;
    visited.add(current);
    for (const edge of graphEdges.filter(e => e.from === current || e.to === current)) {
      const next = edge.from === current ? edge.to : edge.from;
      if (!visited.has(next) && distances[current] + edge.weight < distances[next]) {
        distances[next] = distances[current] + edge.weight;
        previous[next] = current;
      }
    }
    steps.push({ current, visited: [...visited], distances: { ...distances }, previous: { ...previous } });
    if (current === 'G') break;
  }
  const path: string[] = [];
  let cursor: string | null = 'G';
  while (cursor) { path.unshift(cursor); cursor = previous[cursor]; }
  return { steps, path, total: distances.G };
}
const dijkstra = makeDijkstraSteps();

function Node3D({ node, color, sub }: { node: GraphNode; color: string; sub: string }) {
  return <group position={node.position}>
    <mesh><sphereGeometry args={[0.22, 28, 28]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.65} metalness={0.28} roughness={0.25} /></mesh>
    <mesh scale={1.38}><sphereGeometry args={[0.22, 24, 24]} /><meshBasicMaterial color={color} wireframe transparent opacity={0.23} /></mesh>
    <Html center distanceFactor={9} position={[0, -0.43, 0]}><div className="algo-node-label"><b>{node.label}</b><small>{sub}</small></div></Html>
  </group>;
}

function DijkstraScene({ step }: { step: number }) {
  const state = dijkstra.steps[step];
  const pathEdges = new Set(dijkstra.path.slice(1).map((id, i) => [dijkstra.path[i], id].sort().join('-')));
  return <group>
    {graphEdges.map((edge, i) => {
      const a = graphNodes.find(n => n.id === edge.from)!; const b = graphNodes.find(n => n.id === edge.to)!;
      const onPath = pathEdges.has([edge.from, edge.to].sort().join('-')) && step === dijkstra.steps.length - 1;
      return <group key={i}>
        <Line points={[a.position, b.position]} color={onPath ? '#45e0b1' : '#6885a8'} lineWidth={onPath ? 3 : 1.2} transparent opacity={onPath ? 1 : 0.48} />
        <Html position={[(a.position[0] + b.position[0]) / 2, (a.position[1] + b.position[1]) / 2 + 0.12, 0]} center distanceFactor={10}><span className="algo-edge-weight">{edge.weight}</span></Html>
      </group>;
    })}
    {graphNodes.map(node => {
      const isCurrent = state.current === node.id;
      const visited = state.visited.includes(node.id);
      const color = isCurrent ? '#ffc66e' : visited ? '#43d7ac' : '#76a8ff';
      const distance = state.distances[node.id] === Infinity ? '∞' : String(state.distances[node.id]);
      return <Node3D key={node.id} node={node} color={color} sub={`d = ${distance}`} />;
    })}
    <gridHelper args={[9, 18, '#36516d', '#1b3046']} position={[0, -1.95, 0]} />
  </group>;
}


function makeBfsSteps() {
  const adjacency: Record<string, string[]> = Object.fromEntries(graphNodes.map(node => [node.id, []]));
  graphEdges.forEach(edge => { adjacency[edge.from].push(edge.to); adjacency[edge.to].push(edge.from); });
  const queue = ['A']; const seen = new Set(['A']); const order: string[] = [];
  const snapshots: Array<{ current: string | null; queue: string[]; visited: string[] }> = [{ current: null, queue: [...queue], visited: [] }];
  while (queue.length) {
    const current = queue.shift()!; order.push(current);
    for (const next of adjacency[current]) if (!seen.has(next)) { seen.add(next); queue.push(next); }
    snapshots.push({ current, queue: [...queue], visited: [...order] });
    if (current === 'G') break;
  }
  return { snapshots, order };
}
const bfs = makeBfsSteps();
const sortSnapshots: number[][] = (() => {
  const values = [8, 3, 6, 2, 9, 4, 1, 7]; const snapshots = [values.slice()];
  for (let end = values.length - 1; end > 0; end--) {
    for (let i = 0; i < end; i++) {
      if (values[i] > values[i + 1]) { [values[i], values[i + 1]] = [values[i + 1], values[i]]; snapshots.push(values.slice()); }
    }
    snapshots.push(values.slice());
  }
  return snapshots;
})();
function BfsScene({ step }: { step: number }) {
  const state = bfs.snapshots[step];
  return <group>
    {graphEdges.map((edge, i) => { const a = graphNodes.find(n => n.id === edge.from)!; const b = graphNodes.find(n => n.id === edge.to)!; return <Line key={i} points={[a.position,b.position]} color="#6885a8" lineWidth={1.2} transparent opacity={0.48}/>; })}
    {graphNodes.map(node => { const visited = state.visited.includes(node.id); const current = state.current === node.id; return <Node3D key={node.id} node={node} color={current ? '#ffc66e' : visited ? '#43d7ac' : '#76a8ff'} sub={current ? 'current' : visited ? 'visited' : 'waiting'}/>; })}
    <gridHelper args={[9,18,'#36516d','#1b3046']} position={[0,-1.95,0]}/>
  </group>;
}
function SortingScene({ step }: { step: number }) {
  const values = sortSnapshots[step];
  return <group>
    {values.map((value, index) => <group key={index} position={[(index - 3.5) * 0.78, value * 0.24 - 1.1, 0]}>
      <mesh><boxGeometry args={[0.48, value * 0.48, 0.42]}/><meshStandardMaterial color={index > 0 && values[index - 1] > value ? '#ffc66e' : '#55d8b5'} emissive="#1d8b7a" emissiveIntensity={0.28}/></mesh>
      <Html position={[0, value * 0.24 + 0.18, 0]} center distanceFactor={9}><span className="algo-edge-weight">{value}</span></Html>
    </group>)}
    <gridHelper args={[8,16,'#36516d','#1b3046']} position={[0,-1.55,0]}/>
  </group>;
}

const classCards = [
  { id: 'Vehicle', title: 'Vehicle', meta: 'BASE CLASS', x: 0, y: 2.15, z: 0, fields: 'speed · brand', methods: 'move() · stop()' },
  { id: 'Car', title: 'Car extends Vehicle', meta: 'SUBCLASS', x: -2.05, y: 0.25, z: 0.3, fields: 'doors · fuelType', methods: 'openTrunk()' },
  { id: 'Bike', title: 'Bike extends Vehicle', meta: 'SUBCLASS', x: 2.05, y: 0.25, z: -0.3, fields: 'hasCarrier', methods: 'kickStart()' },
  { id: 'ElectricCar', title: 'ElectricCar extends Car', meta: 'SPECIALIZED CLASS', x: -2.05, y: -1.75, z: 0, fields: 'battery · range', methods: 'charge() · move()' },
];
function InheritanceScene({ selected, setSelected }: { selected: string; setSelected: (id: string) => void }) {
  const links: [Point, Point][] = [ [[0, 1.75, 0], [-2.05, 0.7, 0.3]], [[0, 1.75, 0], [2.05, 0.7, -0.3]], [[-2.05, -0.05, 0.3], [-2.05, -1.25, 0]] ];
  return <group>
    {links.map((link, i) => <Line key={i} points={link} color="#7c9dcb" lineWidth={2} transparent opacity={0.7} />)}
    {classCards.map(card => {
      const active = selected === card.id;
      return <group key={card.id} position={[card.x, card.y, card.z]} onClick={() => setSelected(card.id)}>
        <mesh><boxGeometry args={[2.25, 1.12, 0.18]} /><meshStandardMaterial color={active ? '#164b53' : '#182a40'} emissive={active ? '#1c9e91' : '#294d70'} emissiveIntensity={active ? 0.6 : 0.18} metalness={0.35} roughness={0.35} /></mesh>
        <mesh position={[0, 0, 0.1]}><boxGeometry args={[2.3, 1.17, 0.04]} /><meshBasicMaterial color={active ? '#67e3c5' : '#527ca7'} wireframe /></mesh>
        <Html center distanceFactor={8} position={[0, 0, 0.22]}>
          <button className={`inheritance-card ${active ? 'active' : ''}`} onClick={() => setSelected(card.id)}><small>{card.meta}</small><b>{card.title}</b><span>{card.fields}</span><span>{card.methods}</span></button>
        </Html>
      </group>;
    })}
    <gridHelper args={[8, 16, '#36516d', '#1b3046']} position={[0, -2.55, 0]} />
  </group>;
}

function activationValue(kind: string, x: number) {
  if (kind === 'sigmoid') return 1 / (1 + Math.exp(-x));
  if (kind === 'tanh') return Math.tanh(x);
  if (kind === 'relu') return Math.max(0, x);
  if (kind === 'leaky') return x >= 0 ? x : 0.08 * x;
  return x;
}
function ActivationScene({ kind, input }: { kind: string; input: number }) {
  const points = useMemo(() => Array.from({ length: 121 }, (_, i) => {
    const x = -4 + i / 15;
    return [x * 0.78, activationValue(kind, x) * 1.05, 0] as Point;
  }), [kind]);
  const output = activationValue(kind, input);
  return <group>
    <gridHelper args={[7, 14, '#3c5874', '#20374e']} rotation={[Math.PI / 2, 0, 0]} />
    <Line points={[[-3.5, 0, 0], [3.5, 0, 0]]} color="#e6a96a" lineWidth={1.4} />
    <Line points={[[0, -2.5, 0], [0, 2.5, 0]]} color="#7e9fff" lineWidth={1.4} />
    <Line points={points} color="#60e0bd" lineWidth={3} />
    <Line points={[[input * 0.78, 0, 0.04], [input * 0.78, output * 1.05, 0.04]]} color="#ffc66e" lineWidth={2} dashed />
    <mesh position={[input * 0.78, output * 1.05, 0.06]}><sphereGeometry args={[0.105, 24, 24]} /><meshStandardMaterial color="#ffc66e" emissive="#ffae45" emissiveIntensity={1.4} /></mesh>
    <Html position={[input * 0.78, output * 1.05 + 0.32, 0]} center distanceFactor={9}><span className="algo-edge-weight">({input.toFixed(1)}, {output.toFixed(3)})</span></Html>
  </group>;
}

export default function AlgorithmPlayground3D() {
  const [mode, setMode] = useState<Mode>(() => {
    if (typeof window === 'undefined') return 'dijkstra';
    const requested = new URLSearchParams(window.location.search).get('experiment');
    return requested === 'inheritance' || requested === 'activation' || requested === 'bfs' || requested === 'sorting' ? requested : 'dijkstra';
  });
  const [step, setStep] = useState(0);
  const [sortingStep, setSortingStep] = useState(0);
  const [selectedClass, setSelectedClass] = useState('ElectricCar');
  const [activation, setActivation] = useState('sigmoid');
  const [input, setInput] = useState(1.2);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  useEffect(() => {
    const sync = () => setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);
  const state = dijkstra.steps[step];
  const selected = classCards.find(c => c.id === selectedClass) ?? classCards[0];
  const output = activationValue(activation, input);
  const reset = () => setStep(0);
  return <section className="algorithm-studio panel" data-theme={theme}>
    <div className="algo-studio-head"><div><div className="concept-kicker">MCI · MECHANISM VISUALIZER</div><h2>See the algorithm <em>think.</em></h2><p>Step through execution, inspect state and manipulate the model in three dimensions.</p></div><span className="concept-live"><i/> INTERACTIVE</span></div>
    <div className="algo-tabs" role="tablist" aria-label="Algorithm visualizers">
      <button className={mode === 'dijkstra' ? 'selected' : ''} onClick={() => setMode('dijkstra')} role="tab" aria-selected={mode === 'dijkstra'}>01 · Dijkstra</button>
      <button className={mode === 'bfs' ? 'selected' : ''} onClick={() => { setMode('bfs'); setStep(0); }} role="tab" aria-selected={mode === 'bfs'}>02 · BFS traversal</button>
      <button className={mode === 'sorting' ? 'selected' : ''} onClick={() => { setMode('sorting'); setSortingStep(0); }} role="tab" aria-selected={mode === 'sorting'}>03 · Bubble sort</button>
      <button className={mode === 'inheritance' ? 'selected' : ''} onClick={() => setMode('inheritance')} role="tab" aria-selected={mode === 'inheritance'}>04 · Java inheritance</button>
      <button className={mode === 'activation' ? 'selected' : ''} onClick={() => setMode('activation')} role="tab" aria-selected={mode === 'activation'}>05 · Activation functions</button>
    </div>
    <div className="algo-stage-grid">
      <div className="algo-canvas-wrap">
        <Canvas camera={{ position: [0, 2.7, 8.2], fov: 43 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}>
          <color attach="background" args={[theme === 'light' ? '#eaf1f7' : '#071321']} /><fog attach="fog" args={[theme === 'light' ? '#eaf1f7' : '#071321', 12, 22]} />
          <ambientLight intensity={0.9} /><pointLight position={[3, 5, 5]} intensity={theme === 'light' ? 18 : 24} color="#78d9ff" /><pointLight position={[-4, 1, -3]} intensity={14} color="#967aff" />
          {mode === 'dijkstra' && <DijkstraScene step={step} />}
          {mode === 'bfs' && <BfsScene step={Math.min(step, bfs.snapshots.length - 1)} />}
          {mode === 'sorting' && <SortingScene step={sortingStep} />}
          {mode === 'inheritance' && <InheritanceScene selected={selectedClass} setSelected={setSelectedClass} />}
          {mode === 'activation' && <ActivationScene kind={activation} input={input} />}
          <OrbitControls makeDefault enableDamping dampingFactor={0.08} minDistance={4} maxDistance={14} />
        </Canvas>
        <span className="algo-canvas-hint">DRAG TO ORBIT · SCROLL TO ZOOM</span>
      </div>
      <aside className="algo-inspector">
        {mode === 'dijkstra' && <>
          <span className="control-tag">GRAPH ALGORITHM · SHORTEST PATH</span><h3>Dijkstra's algorithm</h3>
          <p>Find the minimum-cost route from A to G. Each step selects the unvisited node with the smallest tentative distance, then relaxes its neighbours.</p>
          <div className="algo-state-row"><div><small>ACTIVE NODE</small><b>{state.current ?? '—'}</b></div><div><small>VISITED</small><b>{state.visited.length}/{graphNodes.length}</b></div><div><small>GOAL DISTANCE</small><b>{state.distances.G === Infinity ? '∞' : state.distances.G}</b></div></div>
          <div className="algo-actions"><button onClick={reset}>↺ Reset</button><button onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0}>← Back</button><button className="primary" onClick={() => setStep(s => Math.min(dijkstra.steps.length - 1, s + 1))} disabled={step === dijkstra.steps.length - 1}>Next step →</button></div>
          <div className="algo-progress"><span style={{ width: `${(step / (dijkstra.steps.length - 1)) * 100}%` }} /></div>
          <div className="algo-code"><div className="algo-code-head">EXECUTION TRACE <span>STEP {step}/{dijkstra.steps.length - 1}</span></div><code>{state.current ? `visit(${state.current})\nrelax(neighbours(${state.current}))\nvisited = {` + state.visited.join(', ') + '}' : 'dist[A] = 0\nall other distances = ∞\nselect minimum tentative distance'}</code></div>
          <div className="concept-insight"><b>Shortest path</b><p>{step === dijkstra.steps.length - 1 ? `${dijkstra.path.join(' → ')} · total cost ${dijkstra.total}` : 'Advance until the goal is selected. Green nodes are finalized; amber marks the current node.'}</p></div>
        </>}
        {mode === 'bfs' && <>
          <span className="control-tag">GRAPH TRAVERSAL · FIFO FRONTIER</span><h3>Breadth-first search</h3>
          <p>BFS explores the graph in layers. A FIFO queue ensures that nodes are visited in nondecreasing number of edges from A.</p>
          <div className="algo-state-row"><div><small>CURRENT</small><b>{bfs.snapshots[Math.min(step,bfs.snapshots.length-1)].current ?? '—'}</b></div><div><small>QUEUE</small><b>{bfs.snapshots[Math.min(step,bfs.snapshots.length-1)].queue.join(' ') || '∅'}</b></div><div><small>VISITED</small><b>{bfs.snapshots[Math.min(step,bfs.snapshots.length-1)].visited.length}/7</b></div></div>
          <div className="algo-actions"><button onClick={()=>setStep(0)}>↺ Reset</button><button onClick={()=>setStep(s=>Math.max(0,s-1))} disabled={step===0}>← Back</button><button className="primary" onClick={()=>setStep(s=>Math.min(bfs.snapshots.length-1,s+1))} disabled={step===bfs.snapshots.length-1}>Next step →</button></div>
          <div className="algo-code"><div className="algo-code-head">VISIT ORDER <span>STEP {step}/{bfs.snapshots.length-1}</span></div><code>{bfs.snapshots[Math.min(step,bfs.snapshots.length-1)].visited.join(' → ') || 'queue = [A]'}\nqueue = [{bfs.snapshots[Math.min(step,bfs.snapshots.length-1)].queue.join(', ')}]</code></div>
          <div className="concept-insight"><b>Key property</b><p>In an unweighted graph, BFS finds a path with the fewest edges. Its time complexity with adjacency lists is O(V + E).</p></div>
        </>}
        {mode === 'sorting' && <>
          <span className="control-tag">SORTING · ADJACENT EXCHANGE</span><h3>Bubble sort</h3>
          <p>Compare adjacent values and swap an inverted pair. Large values drift toward the right after each complete pass.</p>
          <div className="algo-state-row"><div><small>SNAPSHOT</small><b>{sortingStep}/{sortSnapshots.length-1}</b></div><div><small>ARRAY</small><b>{sortSnapshots[sortingStep].join(' ')}</b></div></div>
          <div className="algo-actions"><button onClick={()=>setSortingStep(0)}>↺ Reset</button><button onClick={()=>setSortingStep(s=>Math.max(0,s-1))} disabled={sortingStep===0}>← Back</button><button className="primary" onClick={()=>setSortingStep(s=>Math.min(sortSnapshots.length-1,s+1))} disabled={sortingStep===sortSnapshots.length-1}>Next swap →</button></div>
          <div className="algo-progress"><span style={{width:`${sortingStep/(sortSnapshots.length-1)*100}%`}}/></div>
          <div className="concept-insight"><b>Complexity</b><p>Bubble sort is O(n²) average and worst case, O(1) auxiliary space, and stable when equal elements are not swapped. It is useful pedagogically, not for large datasets.</p></div>
        </>}
        {mode === 'inheritance' && <>
          <span className="control-tag">OBJECT-ORIENTED PROGRAMMING</span><h3>Java inheritance</h3>
          <p>Select a class in the 3D hierarchy. Child classes inherit accessible fields and methods from their parent, then extend or override behaviour.</p>
          <div className="class-inspector"><small>SELECTED CLASS</small><b>{selected.title}</b><span>Declared fields: {selected.fields}</span><span>Declared methods: {selected.methods}</span></div>
          <div className="inheritance-example"><div className="algo-code-head">JAVA · CONCEPTUAL EXAMPLE</div><code>{selectedClass === 'ElectricCar' ? 'class ElectricCar extends Car {\n  int battery;\n  void charge() { ... }\n  @Override\n  void move() { ... }\n}' : selectedClass === 'Car' ? 'class Car extends Vehicle {\n  int doors;\n  void openTrunk() { ... }\n}' : selectedClass === 'Bike' ? 'class Bike extends Vehicle {\n  boolean hasCarrier;\n  void kickStart() { ... }\n}' : 'class Vehicle {\n  int speed;\n  String brand;\n  void move() { ... }\n}'}</code></div>
          <div className="concept-insight"><b>Inheritance is not copying</b><p>An ElectricCar is a Car and therefore a Vehicle. It inherits accessible behaviour through the chain, while overriding a method can provide specialized runtime behaviour.</p></div>
        </>}
        {mode === 'activation' && <>
          <span className="control-tag">NEURAL NETWORKS · NON-LINEARITY</span><h3>Activation functions</h3>
          <p>Change the input and function. The 3D curve shows how a neuron transforms its pre-activation value z into output a.</p>
          <label className="control-label" htmlFor="activation-kind">Function</label><select id="activation-kind" className="algo-select" value={activation} onChange={e => setActivation(e.target.value)}><option value="sigmoid">Sigmoid</option><option value="tanh">Tanh</option><option value="relu">ReLU</option><option value="leaky">Leaky ReLU</option><option value="linear">Linear</option></select>
          <label className="control-label" htmlFor="activation-input">Input z <strong>{input.toFixed(2)}</strong></label><input id="activation-input" type="range" min="-4" max="4" step="0.05" value={input} onChange={e => setInput(Number(e.target.value))} />
          <div className="algo-equation"><span>z</span><b>{input.toFixed(2)}</b><span>→</span><span>a = f(z)</span><b>{output.toFixed(4)}</b></div>
          <div className="concept-insight"><b>Why non-linearity matters</b><p>Without nonlinear activations, stacking linear layers is still equivalent to one linear transformation. Activation functions let neural networks model nonlinear relationships.</p></div>
        </>}
      </aside>
    </div>
  </section>;
}
