'use client';

import { useRef, useMemo, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { useUniverse } from '@/store/universe';

interface PlanetConfig {
  id: string;
  label: string;
  orbitRadius: number;
  orbitSpeed: number;
  orbitOffset: number;
  size: number;
  color: string;
  glowColor: string;
  ringColor?: string;
  icon: string;
}

const PLANETS: PlanetConfig[] = [
  {
    id: 'project',
    label: 'PROJECT PLANET',
    orbitRadius: 6,
    orbitSpeed: 0.15,
    orbitOffset: 0,
    size: 0.6,
    color: '#8b00ff',
    glowColor: '#8b00ff',
    ringColor: '#ff006e',
    icon: '🚀',
  },
  {
    id: 'skill',
    label: 'SKILL NEBULA',
    orbitRadius: 9,
    orbitSpeed: 0.1,
    orbitOffset: Math.PI * 0.4,
    size: 0.55,
    color: '#00f5ff',
    glowColor: '#00f5ff',
    icon: '⚡',
  },
  {
    id: 'research',
    label: 'RESEARCH STATION',
    orbitRadius: 11,
    orbitSpeed: 0.07,
    orbitOffset: Math.PI * 0.8,
    size: 0.45,
    color: '#0066ff',
    glowColor: '#0066ff',
    icon: '🔬',
  },
  {
    id: 'terminal',
    label: 'TERMINAL MOON',
    orbitRadius: 13,
    orbitSpeed: 0.055,
    orbitOffset: Math.PI * 1.3,
    size: 0.35,
    color: '#00ff88',
    glowColor: '#00ff88',
    icon: '💻',
  },
  {
    id: 'contact',
    label: 'CONTACT GATE',
    orbitRadius: 15,
    orbitSpeed: 0.04,
    orbitOffset: Math.PI * 1.8,
    size: 0.4,
    color: '#ff006e',
    glowColor: '#ff006e',
    icon: '📡',
  },
];

function Planet({ config, time }: { config: PlanetConfig; time: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const setActivePlanet = useUniverse((s) => s.setActivePlanet);
  const setPhase = useUniverse((s) => s.setPhase);

  const angle = config.orbitOffset + time * config.orbitSpeed;
  const x = Math.cos(angle) * config.orbitRadius;
  const z = Math.sin(angle) * config.orbitRadius;
  const y = Math.sin(angle * 0.5) * 0.8;

  const mat = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(config.color) },
      uTime: { value: 0 },
      uHovered: { value: 0 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec2 vUv;
      uniform float uTime;
      uniform float uHovered;
      void main() {
        vNormal = normal;
        vUv = uv;
        float wave = sin(position.y * 8.0 + uTime * 2.0) * 0.015 * uHovered;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normal * wave, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;
      varying vec2 vUv;
      uniform vec3 uColor;
      uniform float uTime;
      uniform float uHovered;
      void main() {
        float fresnel = pow(1.0 - abs(dot(normalize(vNormal), vec3(0.0, 0.0, 1.0))), 2.5);
        float grid = step(0.98, sin(vUv.x * 20.0)) + step(0.98, sin(vUv.y * 20.0));
        grid *= 0.2 * uHovered;
        float pulse = sin(uTime * 3.0) * 0.1 + 0.9;
        vec3 color = uColor * (0.4 + fresnel * 0.8 + grid);
        color *= pulse;
        gl_FragColor = vec4(color, 0.85 + fresnel * 0.15);
      }
    `,
    transparent: true,
  }), [config.color]);

  useFrame((state) => {
    mat.uniforms.uTime.value = state.clock.elapsedTime;
    mat.uniforms.uHovered.value += (hovered ? 1 : 0 - mat.uniforms.uHovered.value) * 0.1;

    if (meshRef.current) {
      meshRef.current.rotation.y += 0.005;
      meshRef.current.rotation.x += 0.002;
    }

    if (glowRef.current) {
      const scale = 1.3 + Math.sin(state.clock.elapsedTime * 2) * 0.05;
      glowRef.current.scale.setScalar(hovered ? scale * 1.3 : scale);
    }
  });

  return (
    <group position={[x, y, z]}>
      <mesh
        ref={meshRef}
        material={mat}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onClick={() => {
          setActivePlanet(config.id as 'skill' | 'project' | 'research' | 'terminal' | 'contact');
          setPhase('planet');
        }}
      >
        <sphereGeometry args={[config.size, 32, 32]} />
      </mesh>

      {/* Glow halo */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[config.size, 16, 16]} />
        <meshBasicMaterial color={config.glowColor} transparent opacity={0.06} side={THREE.BackSide} />
      </mesh>

      {/* Ring for project planet */}
      {config.ringColor && (
        <mesh rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[config.size * 1.6, 0.02, 8, 64]} />
          <meshBasicMaterial color={config.ringColor} transparent opacity={0.5} />
        </mesh>
      )}

      {/* Point light */}
      <pointLight color={config.glowColor} intensity={hovered ? 2 : 1} distance={4} />

      {/* Label billboard */}
      {hovered && (
        <Billboard>
          <Text
            position={[0, config.size + 0.4, 0]}
            fontSize={0.18}
            color={config.color}
            anchorX="center"
            anchorY="middle"
            font="/fonts/orbitron.woff"
          >
            {config.label}
          </Text>
        </Billboard>
      )}
    </group>
  );
}

function OrbitRing({ radius }: { radius: number }) {
  const mat = useMemo(() => new THREE.LineBasicMaterial({
    color: '#00f5ff',
    transparent: true,
    opacity: 0.08,
  }), []);

  const geo = useMemo(() => {
    const points = [];
    for (let i = 0; i <= 128; i++) {
      const angle = (i / 128) * Math.PI * 2;
      points.push(new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius));
    }
    return new THREE.BufferGeometry().setFromPoints(points);
  }, [radius]);

  return <lineLoop geometry={geo} material={mat} />;
}

export default function PlanetSystem() {
  const groupRef = useRef<THREE.Group>(null);
  const timeRef = useRef(0);

  useFrame((state, delta) => {
    timeRef.current += delta;
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.01;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Orbit path rings */}
      {PLANETS.map((p) => (
        <OrbitRing key={`orbit-${p.id}`} radius={p.orbitRadius} />
      ))}

      {/* Planets — use a frame-driven component */}
      <PlanetsAnimated />
    </group>
  );
}

function PlanetsAnimated() {
  const timeRef = useRef(0);
  const [tick, setTick] = useState(0);

  useFrame((_, delta) => {
    timeRef.current += delta;
    setTick((t) => t + 1);
  });

  return (
    <>
      {PLANETS.map((config) => (
        <Planet key={config.id} config={config} time={timeRef.current} />
      ))}
    </>
  );
}
