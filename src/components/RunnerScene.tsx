import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import { useRef } from "react";
import type { Mesh } from "three";

function Core() {
  const ref = useRef<Mesh>(null);
  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.22;
      ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.35) * 0.12;
    }
  });
  return (
    <Float speed={1.1} rotationIntensity={0.25} floatIntensity={0.6}>
      <mesh ref={ref}>
        <icosahedronGeometry args={[1.18, 2]} />
        <meshStandardMaterial color="#57c7e8" metalness={0.72} roughness={0.22} wireframe />
      </mesh>
      <mesh scale={0.78}>
        <icosahedronGeometry args={[1.18, 2]} />
        <meshStandardMaterial color="#142c4a" metalness={0.5} roughness={0.3} />
      </mesh>
    </Float>
  );
}

export default function RunnerScene() {
  return (
    <div className="absolute inset-0 -z-0 opacity-90" aria-label="Animated abstract 3D learning-world scene">
      <Canvas camera={{ position: [0, 0, 5.2], fov: 42 }} dpr={[1, 1.5]}>
        <ambientLight intensity={1.2} />
        <pointLight position={[3, 3, 4]} intensity={24} color="#7dd3fc" />
        <pointLight position={[-3, -2, 1]} intensity={10} color="#818cf8" />
        <Core />
        <Sparkles count={75} scale={7} size={2} speed={0.25} color="#9bdcff" />
      </Canvas>
    </div>
  );
}