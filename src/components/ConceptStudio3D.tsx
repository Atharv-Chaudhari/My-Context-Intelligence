import { Canvas, useFrame } from '@react-three/fiber';
import { Line, OrbitControls } from '@react-three/drei';
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import * as THREE from 'three';

type Mode = 'network' | 'vectors' | 'rl';
type Vec3 = [number, number, number];

const networkLayers: Vec3[][] = [
  [[-2.25, 1.05, 0], [-2.25, 0.35, 0], [-2.25, -0.35, 0], [-2.25, -1.05, 0]],
  [[0, 1.35, 0], [0, 0.45, 0], [0, -0.45, 0], [0, -1.35, 0]],
  [[2.25, 0.8, 0], [2.25, 0, 0], [2.25, -0.8, 0]],
];

function PulseNode({ position, active, color }: { position: Vec3; active: boolean; color: string }) {
  const mesh = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const scale = active ? 1 + Math.sin(clock.elapsedTime * 3.2 + position[1]) * 0.12 : 1;
    mesh.current?.scale.setScalar(scale);
  });
  return <mesh ref={mesh} position={position}>
    <sphereGeometry args={[0.16, 24, 24]} />
    <meshStandardMaterial color={color} emissive={color} emissiveIntensity={active ? 1.4 : 0.32} roughness={0.25} metalness={0.25} />
  </mesh>;
}

function SignalParticle({from, to, signal, phase}: {from: Vec3; to: Vec3; signal: number; phase: number}) {
  const ref = useRef<THREE.Mesh>(null);
  const start = useMemo(() => new THREE.Vector3(...from), [from]);
  const end = useMemo(() => new THREE.Vector3(...to), [to]);
  useFrame(({clock}) => {
    if (!ref.current) return;
    const t = (clock.elapsedTime * (0.18 + signal * 0.9) + phase) % 1;
    ref.current.position.lerpVectors(start, end, t);
  });
  return <mesh ref={ref}>
    <sphereGeometry args={[0.055 + signal * 0.025, 12, 12]} />
    <meshBasicMaterial color="#d5fff5" />
  </mesh>;
}

function NeuralNetwork({signal}: {signal: number}) {
  const connections = useMemo(() => networkLayers.slice(0, -1).flatMap((layer, index) => layer.flatMap(a => networkLayers[index + 1].map(b => [a, b] as [Vec3, Vec3]))), []);
  return <group>
    {connections.map((edge, i) => <Line key={i} points={edge} color="#5d9cba" transparent opacity={0.16 + signal * 0.42} lineWidth={1} />)}
    {connections.filter((_, i) => i % 4 === 0).map((edge, i) => <SignalParticle key={`pulse-${i}`} from={edge[0]} to={edge[1]} signal={signal} phase={i * 0.13} />)}
    {networkLayers.map((layer, layerIndex) => layer.map((position, i) => <PulseNode key={`${layerIndex}-${i}`} position={position} active={signal > 0.55 && (i + layerIndex) % 2 === 0} color={layerIndex === 0 ? '#72c9f4' : layerIndex === 1 ? '#8ee6d1' : '#d5a8ff'} />))}
    <mesh position={[0, 0, -0.3]}><torusGeometry args={[2.8, 0.012, 8, 100]} /><meshBasicMaterial color="#4e91b5" transparent opacity={0.22} /></mesh>
  </group>;
}

function VectorArrow({to, color}: {to: Vec3; color: string}) {
  const direction = new THREE.Vector3(...to).normalize();
  const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);
  const length = new THREE.Vector3(...to).length();
  return <group>
    <Line points={[[0,0,0], to]} color={color} lineWidth={3} />
    <mesh position={to}>
      <sphereGeometry args={[0.09, 20, 20]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.8} />
    </mesh>
    <mesh position={new THREE.Vector3(...to).multiplyScalar(0.5).toArray() as Vec3} quaternion={quaternion}>
      <cylinderGeometry args={[0.018, 0.018, length, 8]} />
      <meshBasicMaterial color={color} transparent opacity={0.45} />
    </mesh>
    <mesh position={new THREE.Vector3(...to).multiplyScalar(1.08).toArray() as Vec3} quaternion={quaternion}>
      <coneGeometry args={[0.11, 0.24, 16]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} />
    </mesh>
    <mesh position={[to[0], to[1] + 0.22, to[2]]}>
      <sphereGeometry args={[0.035, 12, 12]} />
      <meshBasicMaterial color={color} />
    </mesh>
    <group position={[to[0], to[1] + 0.34, to[2]]}>
      <mesh><sphereGeometry args={[0.001]} /><meshBasicMaterial color={color} /></mesh>
    </group>
  </group>;
}

function VectorSpace({x, y, theme}: {x: number; y: number; theme: 'dark'|'light'}) {
  const axes: [Vec3, Vec3][] = [ [[-2.8,0,0],[2.8,0,0]], [[0,-2.2,0],[0,2.2,0]], [[0,0,-2],[0,0,2]] ];
  const vector: Vec3 = [x, y, 0.8];
  return <group>
    {axes.map((axis,i)=><Line key={i} points={axis} color={i===0?'#f0a66d':i===1?'#76d9bd':'#83aaff'} lineWidth={1.4} transparent opacity={0.7} />)}
    <Line points={[[0,0,0], [x,0,0], vector]} color="#a8a0ff" lineWidth={1.5} dashed dashSize={0.08} gapSize={0.06} />
    <VectorArrow to={vector} color="#a8a0ff" />
    <mesh position={vector}><sphereGeometry args={[0.14,24,24]}/><meshStandardMaterial color="#d5c8ff" emissive="#8d7bff" emissiveIntensity={1.2}/></mesh>
    <gridHelper args={[5.5, 11, theme === 'light' ? '#8ca8bd' : '#47718b', theme === 'light' ? '#c3d2df' : '#29445c']} rotation={[0,0,0]} position={[0,-1.9,0]} />
  </group>;
}

function GridWorld({agent, theme}: {agent: [number, number]; theme: 'dark'|'light'}) {
  const cells = Array.from({length:25}, (_,i)=>({x:i%5-2, z:Math.floor(i/5)-2}));
  return <group>
    {cells.map(({x,z})=>{
      const goal = x===2 && z===-2;
      const wall = (x===-1 && z===0) || (x===0 && z===1) || (x===1 && z===1);
      return <mesh key={`${x}-${z}`} position={[x*0.82,-0.12,z*0.82]} receiveShadow>
        <boxGeometry args={[0.76,0.12,0.76]}/>
        <meshStandardMaterial color={goal ? '#247f71' : wall ? (theme === 'light' ? '#52667c' : '#25364b') : (theme === 'light' ? '#d6e2ec' : '#172b40')} roughness={0.75} />
      </mesh>;
    })}
    <mesh position={[2*0.82,0.1,-2*0.82]}><cylinderGeometry args={[0.2,0.2,0.22,24]}/><meshStandardMaterial color="#7be4bd" emissive="#2dba94" emissiveIntensity={0.65}/></mesh>
    <mesh position={[agent[0]*0.82,0.34,agent[1]*0.82]} castShadow>
      <dodecahedronGeometry args={[0.24,1]}/><meshStandardMaterial color="#8dbbff" emissive="#4c8eea" emissiveIntensity={1.1} metalness={0.35} roughness={0.2}/>
    </mesh>
    <gridHelper args={[4.9,5,theme === 'light' ? '#7e9ab0' : '#4b7897',theme === 'light' ? '#b5c7d6' : '#29445c']} position={[0,-0.04,0]} />
  </group>;
}

export default function ConceptStudio3D() {
  const [mode, setMode] = useState<Mode>('network');
  const [signal, setSignal] = useState(0.72);
  const [vectorX, setVectorX] = useState(1.7);
  const [vectorY, setVectorY] = useState(1.25);
  const [agent, setAgent] = useState<[number,number]>([-2,2]);
  const [steps, setSteps] = useState(0);
  const [theme, setTheme] = useState<'dark'|'light'>('dark');
  useEffect(() => {
    const sync = () => setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);
  const move = (dx:number,dz:number) => {
    const nx=Math.max(-2,Math.min(2,agent[0]+dx)); const nz=Math.max(-2,Math.min(2,agent[1]+dz));
    if ((nx===-1&&nz===0)||(nx===0&&nz===1)||(nx===1&&nz===1)) return;
    setAgent([nx,nz]); setSteps(s=>s+1);
  };
  const resetAgent=()=>{setAgent([-2,2]);setSteps(0);};
  return <section className="concept-studio panel" data-theme={theme}>
    <div className="concept-head"><div><div className="concept-kicker">MCI · SPATIAL COMPUTING LAB</div><h2>Understand it in <em>three dimensions.</em></h2><p>Change the parameters. Rotate the model. Watch the mechanism respond.</p></div><span className="concept-live"><i/> REAL-TIME SCENE</span></div>
    <div className="concept-tabs" role="tablist" aria-label="3D learning experiments">
      <button className={mode==='network'?'selected':''} onClick={()=>setMode('network')} role="tab" aria-selected={mode==='network'}><b>01</b> Neural network</button>
      <button className={mode==='vectors'?'selected':''} onClick={()=>setMode('vectors')} role="tab" aria-selected={mode==='vectors'}><b>02</b> Vector space</button>
      <button className={mode==='rl'?'selected':''} onClick={()=>setMode('rl')} role="tab" aria-selected={mode==='rl'}><b>03</b> RL environment</button>
    </div>
    <div className="concept-body">
      <div className="concept-viewport">
        <Canvas camera={{position:[4.4,3.2,6.2],fov:43}} dpr={[1,1.6]} gl={{antialias:true,alpha:true}}>
          <color attach="background" args={[theme === 'light' ? '#eaf1f7' : '#071321']} />
          <fog attach="fog" args={[theme === 'light' ? '#eaf1f7' : '#071321',10,20]} />
          <ambientLight intensity={0.8}/><pointLight position={[3,5,4]} intensity={28} color="#7ddcff"/><pointLight position={[-4,1,-3]} intensity={16} color="#9b83ff"/>
          {mode==='network'&&<NeuralNetwork signal={signal}/>}
          {mode==='vectors'&&<VectorSpace x={vectorX} y={vectorY} theme={theme}/>}
          {mode==='rl'&&<GridWorld agent={agent} theme={theme}/>}
          <OrbitControls makeDefault enableDamping dampingFactor={0.08} minDistance={4} maxDistance={11} />
        </Canvas>
        <div className="scene-hint">DRAG TO ROTATE <span>·</span> SCROLL TO ZOOM</div>
        {mode==='rl'&&<div className="rl-pad"><button onClick={()=>move(0,-1)} aria-label="Move up">↑</button><div><button onClick={()=>move(-1,0)} aria-label="Move left">←</button><button onClick={()=>move(0,1)} aria-label="Move down">↓</button><button onClick={()=>move(1,0)} aria-label="Move right">→</button></div></div>}
      </div>
      <aside className="concept-controls">
        {mode==='network'&&<>
          <div className="control-tag">EXPERIMENT 01</div><h3>Signal propagation</h3><p>Adjust the activation strength and observe how the hidden layer responds. Connections brighten as the signal increases.</p>
          <label className="control-label" htmlFor="signal-strength">Activation strength <strong>{Math.round(signal*100)}%</strong></label><input id="signal-strength" type="range" min="0" max="1" step="0.01" value={signal} onChange={(e: ChangeEvent<HTMLInputElement>)=>setSignal(Number(e.target.value))}/>
          <div className="mini-metrics"><span>INPUT LAYER <b>4 NODES</b></span><span>HIDDEN LAYER <b>4 NODES</b></span><span>OUTPUT LAYER <b>3 NODES</b></span></div>
          <div className="concept-insight"><b>What to notice</b><p>Every neuron receives weighted signals from the previous layer. Real networks also apply biases and activation functions before passing values forward.</p></div>
        </>}
        {mode==='vectors'&&<>
          <div className="control-tag">EXPERIMENT 02</div><h3>Vector coordinates</h3><p>Move the vector endpoint. The projection lines show how its components contribute to the final direction.</p>
          <label className="control-label" htmlFor="vector-x">X component <strong>{vectorX.toFixed(1)}</strong></label><input id="vector-x" type="range" min="-2.4" max="2.4" step="0.1" value={vectorX} onChange={(e: ChangeEvent<HTMLInputElement>)=>setVectorX(Number(e.target.value))}/>
          <label className="control-label" htmlFor="vector-y">Y component <strong>{vectorY.toFixed(1)}</strong></label><input id="vector-y" type="range" min="-1.8" max="1.8" step="0.1" value={vectorY} onChange={(e: ChangeEvent<HTMLInputElement>)=>setVectorY(Number(e.target.value))}/>
          <div className="vector-readout"><span>v =</span><b>[ {vectorX.toFixed(1)}, {vectorY.toFixed(1)}, 0.8 ]</b></div>
          <div className="concept-insight"><b>What to notice</b><p>A vector is a magnitude and direction. Its coordinates describe components along the basis axes; changing one component changes the endpoint and direction.</p></div>
        </>}
        {mode==='rl'&&<>
          <div className="control-tag">EXPERIMENT 03</div><h3>Agent navigation</h3><p>Move the agent through the grid world. Reach the green goal while avoiding blocked cells.</p>
          <div className="rl-stats"><div><small>ENVIRONMENT STEPS</small><strong>{steps.toString().padStart(2,'0')}</strong></div><div><small>AGENT POSITION</small><strong>{agent[0]}, {agent[1]}</strong></div></div>
          <button className="reset-world" onClick={resetAgent}>↺ Reset environment</button>
          {agent[0]===2&&agent[1]===-2&&<div className="goal-success">Goal reached. The agent found the target.</div>}
          <div className="concept-insight"><b>What to notice</b><p>Reinforcement learning frames behaviour as interaction: an agent observes a state, chooses an action, receives a reward and updates its policy.</p></div>
        </>}
      </aside>
    </div>
  </section>;
}
