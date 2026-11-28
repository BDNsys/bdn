import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial } from "@react-three/drei";
import { useReducedMotion } from "framer-motion";
import { MathUtils, type Group } from "three";

function Core({ animate }: { animate: boolean }) {
  const group = useRef<Group>(null);

  useFrame((state, delta) => {
    if (!group.current || !animate) return;
    const dt = Math.min(delta, 0.1);
    group.current.rotation.y += dt * 0.22;
    group.current.rotation.x = MathUtils.damp(
      group.current.rotation.x,
      state.pointer.y * 0.18,
      4,
      dt,
    );
    group.current.rotation.z = MathUtils.damp(
      group.current.rotation.z,
      state.pointer.x * -0.12,
      4,
      dt,
    );
  });

  return (
    <group ref={group}>
      <mesh>
        <torusKnotGeometry args={[1.02, 0.34, 200, 32]} />
        <MeshDistortMaterial
          color="#f7941d"
          roughness={0.3}
          metalness={0.18}
          distort={animate ? 0.16 : 0}
          speed={1.3}
        />
      </mesh>

      <mesh rotation={[1.2, 0.2, 0.4]}>
        <torusGeometry args={[1.85, 0.006, 8, 160]} />
        <meshBasicMaterial color="#f9e2c4" transparent opacity={0.35} />
      </mesh>
      <mesh rotation={[1.5, 0.9, -0.3]}>
        <torusGeometry args={[2.15, 0.004, 8, 160]} />
        <meshBasicMaterial color="#f9e2c4" transparent opacity={0.18} />
      </mesh>
    </group>
  );
}

type SatelliteProps = {
  position: [number, number, number];
  size: number;
  color: string;
  animate: boolean;
  speed?: number;
};

function Satellite({
  position,
  size,
  color,
  animate,
  speed = 1.4,
}: SatelliteProps) {
  return (
    <Float
      speed={animate ? speed : 0}
      rotationIntensity={animate ? 0.7 : 0}
      floatIntensity={animate ? 1.2 : 0}
    >
      <mesh position={position}>
        <sphereGeometry args={[size, 40, 40]} />
        <meshStandardMaterial color={color} roughness={0.22} metalness={0.12} />
      </mesh>
    </Float>
  );
}

export function HeroScene() {
  const reduced = useReducedMotion();

  return (
    <div className="hero-scene" aria-hidden="true">
      <Canvas
        dpr={[1, 1.7]}
        camera={{ position: [0, 0, 5.8], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        frameloop={reduced ? "demand" : "always"}
      >
        <ambientLight intensity={0.65} />
        <directionalLight position={[4, 6, 5]} intensity={2.6} color="#fff3e2" />
        <directionalLight position={[-5, -2, -3]} intensity={1.1} color="#ffab5e" />
        <pointLight position={[0, 0, 3]} intensity={14} distance={10} color="#ff9d2e" />

        <Core animate={!reduced} />
        <Satellite position={[1.9, 1.1, 0.6]} size={0.17} color="#fff7ec" animate={!reduced} />
        <Satellite position={[-1.95, -0.75, 0.3]} size={0.11} color="#ffcf96" animate={!reduced} speed={1.8} />
        <Satellite position={[1.55, -1.5, 0.9]} size={0.085} color="#f7941d" animate={!reduced} speed={1.1} />
        <Satellite position={[-1.45, 1.6, -0.4]} size={0.13} color="#f6efe4" animate={!reduced} speed={1.6} />

        <mesh position={[1.75, 0.15, -1.6]} rotation={[0.25, -0.5, 0.3]}>
          <boxGeometry args={[0.78, 0.78, 0.05]} />
          <meshStandardMaterial color="#f6efe4" roughness={0.65} />
        </mesh>
        <mesh position={[-1.6, -0.1, -1.9]} rotation={[-0.2, 0.6, -0.25]}>
          <boxGeometry args={[0.52, 0.52, 0.04]} />
          <meshStandardMaterial color="#2a241d" roughness={0.5} />
        </mesh>
      </Canvas>
      <span className="hero-scene-badge hero-scene-badge--top">Creative technology</span>
      <span className="hero-scene-badge hero-scene-badge--bottom">Addis Ababa · Worldwide</span>
    </div>
  );
}
