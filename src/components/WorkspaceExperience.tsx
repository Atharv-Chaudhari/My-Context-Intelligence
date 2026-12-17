import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Html, Line, OrbitControls, Stars } from '@react-three/drei';
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import * as THREE from 'three';

type Topic = { id: string; title: string; group: string; description: string; position: [number, number, number]; color: string; notes: string[] };
const topics: Topic[] = [
  { id: 'agents', title: 'Agentic Systems', group: 'AI ENGINEERING', description: 'Reasoning loops, tool orchestration, memory and multi-agent coordination.', position: [0, 1.35, 0], color: '#6ee7d2', notes: ['Agent architectures', 'Tool calling & MCP', 'Evaluation and guardrails'] },
  { id: 'ml', title: 'Machine Learning', group: 'INTELLIGENCE', description: 'From statistical foundations to model training, evaluation and serving.', position: [-2.05, .2, -.15], color: '#77a9ff', notes: ['Feature engineering', 'Model evaluation', 'Serving patterns'] },
  { id: 'data', title: 'Data Systems', group: 'FOUNDATIONS', description: 'Reliable data products, pipelines, storage and feature infrastructure.', position: [2.05, .15, -.2], color: '#f6bd75', notes: ['ETL / ELT systems', 'Feature stores', 'Lakehouse architecture'] },
  { id: 'math', title: 'Mathematics', group: 'FIRST PRINCIPLES', description: 'The mathematical structures underneath algorithms and intelligent systems.', position: [-1.15, -1.35, .35], color: '#c6a3ff', notes: ['Linear algebra', 'Probability', 'Optimization'] },
  { id: 'systems', title: 'Systems & Cloud', group: 'ENGINEERING', description: 'Distributed systems, operating systems, cloud infrastructure and observability.', position: [1.25, -1.25, .25], color: '#ff8fa3', notes: ['Operating systems', 'Distributed systems', 'Cloud architecture'] },
  { id: 'software', title: 'Software & Languages', group: 'COMPUTING', description: 'Programming languages, compilers, software design and engineering practice.', position: [-2.55, 1.45, .7], color: '#f08bc5', notes: ['Data structures', 'Compiler design', 'Software engineering'] },
  { id: 'networks', title: 'Networks & Security', group: 'INFRASTRUCTURE', description: 'Protocols, routing, cryptography, secure systems and web architecture.', position: [2.55, 1.45, .7], color: '#80d6f2', notes: ['Computer networks', 'Cryptography', 'Cybersecurity'] },
  { id: 'robotics', title: 'Robotics & Emerging Tech', group: 'FRONTIERS', description: 'Autonomous systems, computer graphics, human-computer interaction and quantum computing.', position: [0, -2.25, -.7], color: '#c4a2ff', notes: ['Autonomous systems', 'Computer graphics', 'Quantum computing'] },
];
const edges: [string, string][] = [['agents','ml'],['agents','data'],['agents','math'],['agents','systems'],['ml','math'],['data','systems'],['ml','systems'],['software','math'],['software','systems'],['networks','systems'],['networks','data'],['robotics','math'],['robotics','agents']];

function Orb({ topic, active, onSelect }: { topic: Topic; active: boolean; onSelect: () => void }) {
  const mesh = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (mesh.current) { mesh.current.rotation.x += delta * .12; mesh.current.rotation.y += delta * .18; }
    if (halo.current) halo.current.rotation.z += delta * .12;
  });
  return <group position={topic.position}>
    <Float speed={1.2} rotationIntensity={.18} floatIntensity={.22}>
      <mesh ref={mesh} onClick={(e) => { e.stopPropagation(); onSelect(); }} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = 'auto'; }}>
        <icosahedronGeometry args={[active ? .42 : .32, 2]} />
        <meshPhysicalMaterial color={topic.color} roughness={.18} metalness={.55} emissive={topic.color} emissiveIntensity={active ? 1.2 : .42} clearcoat={1} clearcoatRoughness={.1} />
      </mesh>
      <mesh ref={halo} scale={active ? 1.5 : 1.25}>
        <torusGeometry args={[.38, .008, 8, 80]} />
        <meshBasicMaterial color={topic.color} transparent opacity={active ? .9 : .38} />
      </mesh>
    </Float>
    <Html distanceFactor={9} position={[0, .58, 0]} center style={{ pointerEvents: 'none' }}>
      <div className={`graph-label ${active ? 'is-active' : ''}`}><span style={{ background: topic.color }} />{topic.title}</div>
    </Html>
  </group>;
}

function KnowledgeGraph({ selected, onSelect, theme }: { selected: string; onSelect: (id: string) => void; theme: 'dark'|'light' }) {
  const lines = useMemo(() => edges.map(([a,b]) => [new THREE.Vector3(...topics.find(t=>t.id===a)!.position), new THREE.Vector3(...topics.find(t=>t.id===b)!.position)] as [THREE.Vector3,THREE.Vector3]), []);
  return <Canvas camera={{ position: [0, 0, 7.6], fov: 42 }} dpr={[1,1.6]} gl={{ antialias: true, alpha: true }}>
    <color attach="background" args={[theme === 'light' ? '#eaf1f7' : '#050b16']} />
    <fog attach="fog" args={[theme === 'light' ? '#eaf1f7' : '#050b16', 7, 15]} />
    <ambientLight intensity={.7} /><pointLight position={[0,3,4]} intensity={28} color="#8bdcff" /><pointLight position={[-4,-2,2]} intensity={14} color="#7766ff" />
    <Stars radius={45} depth={35} count={theme === 'light' ? 320 : 850} factor={2.4} saturation={theme === 'light' ? .08 : .3} fade speed={.3} />
    {lines.map((line,i)=><Line key={i} points={line} color="#5b8eb8" transparent opacity={.34} lineWidth={1} dashed dashScale={2} dashSize={.12} gapSize={.09} />)}
    <mesh position={[0,0,0]}><sphereGeometry args={[.7,48,48]} /><meshPhysicalMaterial color="#102d48" roughness={.24} metalness={.5} transmission={.25} thickness={1.2} emissive="#0d4d68" emissiveIntensity={.55} /></mesh>
    <mesh position={[0,0,0]}><torusGeometry args={[.88,.009,8,120]} /><meshBasicMaterial color="#5ccde7" transparent opacity={.55} /></mesh>
    <Html position={[0,0,0]} center distanceFactor={8} style={{ pointerEvents: 'none' }}><div className="graph-core">MCI<span>CONTEXT CORE</span></div></Html>
    {topics.map(topic=><Orb key={topic.id} topic={topic} active={selected===topic.id} onSelect={()=>onSelect(topic.id)} />)}
    <OrbitControls enablePan={false} minDistance={5.4} maxDistance={10} minPolarAngle={.55} maxPolarAngle={2.45} autoRotate autoRotateSpeed={.22} />
  </Canvas>;
}

export default function WorkspaceExperience() {
  const [selected, setSelected] = useState('agents');
  const [theme, setTheme] = useState<'dark'|'light'>('dark');
  const [query, setQuery] = useState('');
  const current = topics.find(t=>t.id===selected) ?? topics[0];
  useEffect(()=>{ const saved = localStorage.getItem('mci-theme'); const preferred = saved === 'light' || saved === 'dark' ? saved : (matchMedia('(prefers-color-scheme: light)').matches ? 'light':'dark'); setTheme(preferred); document.documentElement.dataset.theme = preferred; },[]);
  const toggleTheme = () => { const next = theme === 'dark' ? 'light' : 'dark'; setTheme(next); document.documentElement.dataset.theme = next; localStorage.setItem('mci-theme',next); };
  const filtered = topics.filter(t => `${t.title} ${t.group} ${t.description}`.toLowerCase().includes(query.toLowerCase()));
  return <div className="mci-app" data-theme={theme}>
    <aside className="app-rail">
      <a className="rail-brand" href="/" aria-label="MCI home"><span className="brand-cube">M</span></a>
      <div className="rail-stack"><a className="rail-item active" href="/" title="Workspace"><span>◈</span><small>SPACE</small></a><a className="rail-item" href="/library/" title="Knowledge library"><span>▤</span><small>NOTES</small></a><a className="rail-item" href="/lab/" title="Playground"><span>⌘</span><small>LAB</small></a><a className="rail-item" href="/about/" title="Architecture"><span>⌬</span><small>SYSTEM</small></a></div>
      <div className="rail-bottom"><button className="rail-item theme-rail" onClick={toggleTheme} title="Toggle theme"><span>{theme==='dark'?'☼':'☾'}</span><small>{theme==='dark'?'LIGHT':'DARK'}</small></button><div className="avatar-dot">AC</div></div>
    </aside>
    <div className="app-main">
      <header className="app-topbar"><div className="crumbs"><span>MY CONTEXT INTELLIGENCE</span><b>/</b><strong>WORKSPACE</strong></div><div className="topbar-right"><div className="system-state"><i/> ALL SYSTEMS READY</div><button className="theme-button" onClick={toggleTheme} aria-label="Toggle theme">{theme==='dark'?'☼':'☾'} <span>{theme==='dark'?'Light':'Dark'} appearance</span></button><a className="topbar-lab" href="/lab/">Open playground <span>↗</span></a></div></header>
      <main className="workspace-content">
        <section className="welcome-row"><div><div className="micro-label"><span className="live-pulse"/> YOUR PERSONAL ENGINEERING ENVIRONMENT</div><h1>Explore the <em>connections.</em></h1><p>A living map of what you're learning, building and figuring out.</p></div><div className="date-chip"><span>KNOWLEDGE GRAPH</span><strong>08 <small>/ 08 DOMAINS</small></strong></div></section>
        <section className="studio-grid">
          <div className="graph-panel"><div className="panel-head"><div><span className="panel-index">01 — SPATIAL KNOWLEDGE MAP</span><h2>Connected thinking</h2></div><div className="drag-hint"><span>↗</span> DRAG TO ORBIT · SELECT A NODE</div></div><div className="graph-stage"><KnowledgeGraph selected={selected} onSelect={setSelected} theme={theme}/><div className="graph-legend"><span><i className="legend-core"/> CONTEXT CORE</span><span><i className="legend-node"/> KNOWLEDGE DOMAIN</span><span><i className="legend-link"/> CONNECTION</span></div><div className="graph-coordinates">X / Y / Z <b>INTERACTIVE SCENE</b></div></div><div className="graph-footer"><span>THE MAP IS NOT THE TERRITORY.</span><span>08 NODES <b>·</b> 13 RELATIONSHIPS</span></div></div>
          <aside className="inspector-panel"><div className="inspector-head"><span className="panel-index">02 — NODE INSPECTOR</span><span className="inspector-live">LIVE</span></div><div className="inspector-body"><div className="topic-glyph" style={{'--topic-color':current.color} as CSSProperties}><span>✳</span></div><div className="topic-group">{current.group}</div><h2>{current.title}</h2><p>{current.description}</p><div className="inspector-divider"/><div className="related-head"><span>LEARNING THREADS</span><small>{current.notes.length} ITEMS</small></div><div className="thread-list">{current.notes.map((note,i)=><a href="/library/" key={note}><span className="thread-num">0{i+1}</span><span>{note}</span><b>↗</b></a>)}</div><div className="inspector-actions"><a href="/library/">Open notes <span>↗</span></a><a href="/lab/">Experiment <span>↗</span></a></div></div></aside>
        </section>
        <section className="lower-grid"><div className="explore-panel"><div className="panel-head compact"><div><span className="panel-index">03 — KNOWLEDGE DOMAINS</span><h2>Pick a direction</h2></div><div className="domain-count">{filtered.length.toString().padStart(2,'0')} DOMAINS</div></div><div className="domain-search"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search concepts, systems, topics..."/><kbd>FILTER</kbd></div><div className="domain-grid">{filtered.map(t=><button className={`domain-card ${selected===t.id?'chosen':''}`} onClick={()=>setSelected(t.id)} key={t.id}><span className="domain-dot" style={{background:t.color,boxShadow:`0 0 15px ${t.color}66`}}/><span><small>{t.group}</small><strong>{t.title}</strong></span><b>↗</b></button>)}</div></div>
          <div className="activity-panel"><div className="panel-head compact"><div><span className="panel-index">04 — QUICK ACCESS</span><h2>Continue exploring</h2></div></div><div className="quick-links"><a href="/library/"><span className="quick-icon">▤</span><span><small>KNOWLEDGE BASE</small><strong>Technical notes</strong><em>Read, connect, revisit</em></span><b>↗</b></a><a href="/lab/"><span className="quick-icon violet">⌘</span><span><small>INTERACTIVE ENVIRONMENT</small><strong>Playground</strong><em>Write code, run experiments</em></span><b>↗</b></a><a href="/about/"><span className="quick-icon amber">⌬</span><span><small>UNDER THE HOOD</small><strong>System architecture</strong><em>Explore the building blocks</em></span><b>↗</b></a></div></div></section>
        <footer className="app-footer"><span>MY CONTEXT INTELLIGENCE <b>·</b> PERSONAL LEARNING SYSTEM</span><span>BUILT FOR CURIOSITY, ENGINEERED FOR DEPTH</span></footer>
      </main>
    </div>
  </div>;
}
