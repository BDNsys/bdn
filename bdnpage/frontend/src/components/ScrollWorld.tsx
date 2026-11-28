import { useRef, useMemo, useEffect } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Points, PointMaterial, Stars } from "@react-three/drei";
import * as THREE from "three";

type Chapter = {
  eyebrow: string;
  title: string;
  body: string;
  range: [number, number, number, number];
};

const chapters: Chapter[] = [
  {
    eyebrow: "Chapter 01",
    title: "Enter the system",
    body: "A single platform where ideas become shipped products. Scroll to move through it.",
    range: [0, 0.08, 0.22, 0.3],
  },
  {
    eyebrow: "Chapter 02",
    title: "Design the architecture",
    body: "APIs, data models and interfaces planned as one coherent system, not isolated screens.",
    range: [0.22, 0.3, 0.46, 0.54],
  },
  {
    eyebrow: "Chapter 03",
    title: "Build and deploy",
    body: "Clean code, automated pipelines and infrastructure that scales without drama.",
    range: [0.46, 0.54, 0.7, 0.78],
  },
  {
    eyebrow: "Chapter 04",
    title: "Connect and grow",
    body: "Integrations, analytics and iteration that keep the product moving after launch.",
    range: [0.7, 0.78, 0.92, 1],
  },
];

const cameras = [
  { pos: [0, 2.6, 10], target: [0, 0.2, 0] },
  { pos: [-5.2, 2.0, 6.4], target: [0, 0.4, -2.2] },
  { pos: [4.6, 2.8, 5.0], target: [0, 1.0, -4.2] },
  { pos: [0, 3.8, 11.5], target: [0, 0.6, -6.5] },
];

const cyan = "#38bdf8";
const blue = "#6366f1";
const orange = "#f7941d";
const mint = "#34d399";

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function World({ progress, reduced }: { progress: { get: () => number }; reduced: boolean }) {
  const root = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const coreWire = useRef<THREE.LineSegments>(null);
  const ring = useRef<THREE.Mesh>(null);
  const panels = useRef<THREE.Group>(null);
  const servers = useRef<THREE.InstancedMesh>(null);
  const network = useRef<THREE.Group>(null);
  const dataPulse = useRef<THREE.Mesh>(null);

  const posVec = useRef(new THREE.Vector3());
  const tgtVec = useRef(new THREE.Vector3());

  // network node positions
  const nodePositions = useMemo(
    () => [
      new THREE.Vector3(-2.4, 1.1, -3.2),
      new THREE.Vector3(-0.9, 2.0, -4.6),
      new THREE.Vector3(1.3, 0.7, -5.0),
      new THREE.Vector3(2.6, 1.6, -3.6),
      new THREE.Vector3(-1.6, -0.6, -2.4),
      new THREE.Vector3(0.4, -0.9, -4.0),
      new THREE.Vector3(2.0, -0.4, -2.8),
      new THREE.Vector3(0.0, 0.2, -6.2),
    ],
    [],
  );

  // lines connecting nodes (indices)
  const connections = useMemo(
    () => [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 7],
      [7, 2],
      [1, 5],
      [5, 6],
      [6, 3],
      [0, 4],
      [4, 5],
      [4, 0],
    ],
    [],
  );

  const lineGeometry = useMemo(() => {
    const positions: number[] = [];
    connections.forEach(([a, b]) => {
      const pa = nodePositions[a];
      const pb = nodePositions[b];
      positions.push(pa.x, pa.y, pa.z, pb.x, pb.y, pb.z);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    return geo;
  }, [connections, nodePositions]);

  // data particles
  const particleCount = 700;
  const particlePositions = useMemo(() => {
    const arr = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 16;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 9;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 18 - 4;
    }
    return arr;
  }, []);

  // server instance matrices
  const serverCount = 14;
  const serverMatrices = useMemo(() => {
    const matrices: THREE.Matrix4[] = [];
    for (let i = 0; i < serverCount; i++) {
      const col = i % 7;
      const row = Math.floor(i / 7);
      const m = new THREE.Matrix4();
      m.makeTranslation(-3.6 + col * 1.05, -1.1 + row * 0.7, -4.8);
      matrices.push(m);
    }
    return matrices;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const p = THREE.MathUtils.clamp(progress.get(), 0, 1);

    if (reduced) {
      const idx = Math.round(p * (cameras.length - 1));
      const c = cameras[Math.min(idx, cameras.length - 1)];
      state.camera.position.set(c.pos[0], c.pos[1], c.pos[2]);
      state.camera.lookAt(c.target[0], c.target[1], c.target[2]);
      return;
    }

    const segments = cameras.length - 1;
    const scaled = p * segments;
    const i = Math.min(Math.floor(scaled), segments - 1);
    const t = scaled - i;
    const a = cameras[i];
    const b = cameras[Math.min(i + 1, segments)];

    posVec.current.set(
      lerp(a.pos[0], b.pos[0], t),
      lerp(a.pos[1], b.pos[1], t),
      lerp(a.pos[2], b.pos[2], t),
    );
    tgtVec.current.set(
      lerp(a.target[0], b.target[0], t),
      lerp(a.target[1], b.target[1], t),
      lerp(a.target[2], b.target[2], t),
    );

    state.camera.position.lerp(posVec.current, 1 - Math.exp(-4.2 * dt));
    state.camera.lookAt(tgtVec.current);

    // fog
    const fogDensity = lerp(0.028, 0.07, Math.sin(p * Math.PI));
    if (!(state.scene.fog instanceof THREE.FogExp2)) {
      state.scene.fog = new THREE.FogExp2("#05070d", fogDensity);
    }
    const fog = state.scene.fog as THREE.FogExp2;
    fog.density = THREE.MathUtils.damp(fog.density, fogDensity, 4, dt);
    fog.color.set("#05070d");

    // core
    if (core.current) {
      core.current.rotation.y += dt * (0.45 + p * 0.7);
      core.current.rotation.x = lerp(0, 0.9, p);
      const s = lerp(1.15, 0.7, Math.min(p * 1.2, 1));
      core.current.scale.setScalar(THREE.MathUtils.damp(core.current.scale.x, s, 5, dt));
    }
    if (coreWire.current) {
      coreWire.current.rotation.y -= dt * 0.3;
      coreWire.current.rotation.x = lerp(0, -0.6, p);
    }
    if (ring.current) {
      ring.current.rotation.z += dt * 0.5;
      ring.current.rotation.x = lerp(1.1, 0.15, p);
      const o = lerp(0.45, 0.12, p);
      (ring.current.material as THREE.MeshBasicMaterial).opacity = THREE.MathUtils.damp(
        (ring.current.material as THREE.MeshBasicMaterial).opacity,
        o,
        5,
        dt,
      );
    }

    // panels fade in around chapter 2
    if (panels.current) {
      const vis = p < 0.15 ? 0 : p > 0.6 ? 0 : 1;
      panels.current.visible = vis > 0.5;
      panels.current.rotation.y = lerp(-0.6, 0.6, p);
      panels.current.position.x = lerp(0, 0.8, p);
      panels.current.position.y = lerp(0.4, 1.0, p);
    }

    // servers appear chapter 3
    if (servers.current) {
      const vis = p < 0.4 ? 0 : 1;
      servers.current.visible = vis === 1;
      servers.current.position.z = lerp(-2, -4.8, Math.min((p - 0.4) * 2.5, 1));
    }

    // network chapter 4
    if (network.current) {
      const vis = p < 0.62 ? 0 : 1;
      network.current.visible = vis === 1;
      network.current.rotation.y = lerp(0, 0.35, p);
    }

    // data pulse travels along a connection
    if (dataPulse.current) {
      const cycle = (state.clock.elapsedTime * 0.6) % 1;
      const conn = connections[Math.floor(cycle * connections.length)];
      const a = nodePositions[conn[0]];
      const b = nodePositions[conn[1]];
      dataPulse.current.position.lerpVectors(a, b, cycle * connections.length - Math.floor(cycle * connections.length));
      dataPulse.current.visible = p > 0.6;
    }

    if (root.current) {
      root.current.rotation.y = lerp(0, 0.15, p);
    }
  });

  useEffect(() => {
    const mesh = servers.current;
    if (!mesh) return;
    serverMatrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.instanceMatrix.needsUpdate = true;
  }, [serverMatrices]);

  return (
    <group ref={root}>
      <fogExp2 attach="fog" args={["#05070d", 0.04]} />

      <ambientLight intensity={0.45} />
      <directionalLight position={[6, 8, 5]} intensity={2.0} color="#e0f2fe" />
      <directionalLight position={[-5, -2, -4]} intensity={0.8} color="#818cf8" />
      <pointLight position={[0, 0, 3]} intensity={10} distance={9} color={cyan} />
      <pointLight position={[2.5, 1.5, -3]} intensity={6} distance={7} color={orange} />

      {/* grid floor */}
      <gridHelper args={[40, 40, "#1e293b", "#0f172a"]} position={[0, -2.2, -4]} />

      {/* central core */}
      <mesh ref={core}>
        <octahedronGeometry args={[1.15, 0]} />
        <meshStandardMaterial
          color="#0f172a"
          roughness={0.25}
          metalness={0.85}
          emissive={cyan}
          emissiveIntensity={0.35}
        />
      </mesh>
      <lineSegments ref={coreWire}>
        <edgesGeometry args={[new THREE.OctahedronGeometry(1.35, 0)]} />
        <lineBasicMaterial color={cyan} transparent opacity={0.55} />
      </lineSegments>

      <mesh ref={ring} rotation={[1.1, 0.2, 0.4]}>
        <torusGeometry args={[2.1, 0.006, 8, 200]} />
        <meshBasicMaterial color="#cbd5e1" transparent opacity={0.4} />
      </mesh>

      {/* holographic panels - chapter 2 */}
      <group ref={panels}>
        <Float speed={1.3} rotationIntensity={0.3} floatIntensity={0.5}>
          <mesh position={[1.9, 0.9, -1.8]} rotation={[0.15, -0.4, 0.1]}>
            <boxGeometry args={[1.5, 0.95, 0.04]} />
            <meshPhysicalMaterial
              color="#0f172a"
              roughness={0.1}
              metalness={0.1}
              transmission={0.6}
              thickness={0.4}
              transparent
              opacity={0.7}
              emissive={blue}
              emissiveIntensity={0.15}
            />
          </mesh>
        </Float>
        <Float speed={1.6} rotationIntensity={0.4} floatIntensity={0.7}>
          <mesh position={[-1.6, 1.4, -2.6]} rotation={[-0.1, 0.5, -0.05]}>
            <boxGeometry args={[1.2, 0.75, 0.04]} />
            <meshPhysicalMaterial
              color="#0f172a"
              roughness={0.1}
              metalness={0.1}
              transmission={0.55}
              thickness={0.4}
              transparent
              opacity={0.65}
              emissive={cyan}
              emissiveIntensity={0.12}
            />
          </mesh>
        </Float>
      </group>

      {/* server rack - chapter 3 */}
      <instancedMesh ref={servers} args={[undefined, undefined, serverCount]} visible={false}>
        <boxGeometry args={[0.9, 0.55, 0.45]} />
        <meshStandardMaterial color="#0b1220" roughness={0.4} metalness={0.7} emissive="#1e293b" emissiveIntensity={0.2} />
      </instancedMesh>
      {/* server status lights */}
      {serverMatrices.map((m, i) => {
        const pos = new THREE.Vector3();
        m.decompose(pos, new THREE.Quaternion(), new THREE.Vector3());
        return (
          <mesh key={i} position={[pos.x + 0.38, pos.y, pos.z + 0.23]}>
            <sphereGeometry args={[0.04, 12, 12]} />
            <meshStandardMaterial
              color={i % 3 === 0 ? mint : i % 3 === 1 ? cyan : orange}
              emissive={i % 3 === 0 ? mint : i % 3 === 1 ? cyan : orange}
              emissiveIntensity={1.6}
            />
          </mesh>
        );
      })}

      {/* network graph - chapter 4 */}
      <group ref={network} visible={false}>
        {nodePositions.map((pos, i) => (
          <mesh key={i} position={pos}>
            <sphereGeometry args={[0.12, 24, 24]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? cyan : blue}
              emissive={i % 2 === 0 ? cyan : blue}
              emissiveIntensity={1.2}
              roughness={0.2}
              metalness={0.6}
            />
          </mesh>
        ))}
        <lineSegments geometry={lineGeometry}>
          <lineBasicMaterial color={cyan} transparent opacity={0.35} />
        </lineSegments>
        <mesh ref={dataPulse}>
          <sphereGeometry args={[0.07, 16, 16]} />
          <meshStandardMaterial color={mint} emissive={mint} emissiveIntensity={2} />
        </mesh>
      </group>

      {/* data particles */}
      <Points positions={particlePositions} stride={3} frustumCulled={false}>
        <PointMaterial
          transparent
          color={cyan}
          size={0.035}
          sizeAttenuation
          depthWrite={false}
          opacity={0.45}
        />
      </Points>

      <Stars radius={50} depth={40} count={600} factor={2.0} saturation={0.2} fade speed={0.3} />
    </group>
  );
}

function ChapterOverlay({
  chapter,
  progress,
}: {
  chapter: Chapter;
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
}) {
  const opacity = useTransform(progress, chapter.range, [0, 1, 1, 0]);
  const y = useTransform(progress, chapter.range, [24, 0, 0, -16]);

  return (
    <motion.div className="scroll-world-copy" style={{ opacity, y }}>
      <span className="eyebrow eyebrow--light">{chapter.eyebrow}</span>
      <h2 className="scroll-world-title">{chapter.title}</h2>
      <p>{chapter.body}</p>
    </motion.div>
  );
}

export function ScrollWorld() {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  return (
    <section ref={sectionRef} className="scroll-world" aria-label="BDN technology world">
      <div className="scroll-world-sticky">
        <Canvas
          dpr={[1, 1.7]}
          camera={{ position: [0, 2.6, 10], fov: 42 }}
          gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
          frameloop={reduced ? "demand" : "always"}
        >
          <World progress={scrollYProgress} reduced={Boolean(reduced)} />
        </Canvas>

        <div className="scroll-world-overlay">
          {chapters.map((chapter) => (
            <ChapterOverlay key={chapter.title} chapter={chapter} progress={scrollYProgress} />
          ))}
        </div>

        <div className="scroll-world-progress" aria-hidden="true">
          <motion.span style={{ scaleX: scrollYProgress }} />
        </div>
      </div>
    </section>
  );
}
