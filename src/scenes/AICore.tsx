'use client';

import { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export default function AICore() {
  const groupRef = useRef<THREE.Group>(null);
  const sphereRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const { mouse } = useThree();

  // Shader for the AI core surface
  const coreMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor1: { value: new THREE.Color('#00f5ff') },
        uColor2: { value: new THREE.Color('#0066ff') },
        uColor3: { value: new THREE.Color('#8b00ff') },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;
        uniform float uTime;
        
        // Simple noise
        float noise(vec3 p) {
          return sin(p.x * 3.0 + uTime) * sin(p.y * 2.5 + uTime * 0.7) * sin(p.z * 2.0 + uTime * 0.5);
        }
        
        void main() {
          vNormal = normal;
          vPosition = position;
          
          float n = noise(position * 1.5) * 0.08;
          vec3 displaced = position + normal * n;
          
          gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;
        uniform float uTime;
        uniform vec3 uColor1;
        uniform vec3 uColor2;
        uniform vec3 uColor3;
        
        void main() {
          vec3 normal = normalize(vNormal);
          float fresnel = pow(1.0 - abs(dot(normal, vec3(0.0, 0.0, 1.0))), 3.0);
          
          float t1 = sin(uTime * 0.5) * 0.5 + 0.5;
          float t2 = sin(uTime * 0.3 + 1.0) * 0.5 + 0.5;
          
          vec3 color = mix(uColor1, uColor2, t1);
          color = mix(color, uColor3, t2 * 0.5);
          color += fresnel * uColor1 * 1.5;
          
          float pulse = sin(uTime * 2.0) * 0.1 + 0.9;
          gl_FragColor = vec4(color * pulse, 0.9 + fresnel * 0.1);
        }
      `,
      transparent: true,
    });
  }, []);

  // Particle system around core
  const particles = useMemo(() => {
    const count = 500;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    const c1 = new THREE.Color('#00f5ff');
    const c2 = new THREE.Color('#8b00ff');
    const c3 = new THREE.Color('#0066ff');
    const palette = [c1, c2, c3];

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const radius = 1.5 + Math.random() * 2.5;

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(angle);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(angle);
      positions[i * 3 + 2] = radius * Math.cos(phi);

      const c = palette[Math.floor(Math.random() * 3)];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      sizes[i] = Math.random() * 3 + 1;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    return geo;
  }, []);

  const particleMaterial = useMemo(() => new THREE.PointsMaterial({
    size: 0.03,
    vertexColors: true,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    coreMaterial.uniforms.uTime.value = t;

    // Mouse-reactive subtle drift
    if (groupRef.current) {
      groupRef.current.position.x += (mouse.x * 0.3 - groupRef.current.position.x) * 0.02;
      groupRef.current.position.y += (mouse.y * 0.3 - groupRef.current.position.y) * 0.02;
    }

    if (sphereRef.current) {
      sphereRef.current.rotation.y = t * 0.2;
      sphereRef.current.rotation.x = t * 0.1;
      // Pulse scale
      const pulse = 1 + Math.sin(t * 1.5) * 0.03;
      sphereRef.current.scale.setScalar(pulse);
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.4;
      ring1Ref.current.rotation.x = Math.PI / 4;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y = t * 0.3;
      ring2Ref.current.rotation.x = Math.PI / 3;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.z = -t * 0.5;
      ring3Ref.current.rotation.y = Math.PI / 6;
    }

    if (particlesRef.current) {
      particlesRef.current.rotation.y = t * 0.05;
      particlesRef.current.rotation.x = t * 0.03;
    }
  });

  const ringMat = useMemo(() => new THREE.MeshBasicMaterial({
    color: '#00f5ff',
    transparent: true,
    opacity: 0.4,
    side: THREE.DoubleSide,
  }), []);

  const ringMat2 = useMemo(() => new THREE.MeshBasicMaterial({
    color: '#8b00ff',
    transparent: true,
    opacity: 0.3,
    side: THREE.DoubleSide,
  }), []);

  const ringMat3 = useMemo(() => new THREE.MeshBasicMaterial({
    color: '#0066ff',
    transparent: true,
    opacity: 0.35,
    side: THREE.DoubleSide,
  }), []);

  return (
    <group ref={groupRef}>
      {/* Main core sphere */}
      <mesh ref={sphereRef} material={coreMaterial}>
        <sphereGeometry args={[0.8, 64, 64]} />
      </mesh>

      {/* Glow sphere */}
      <mesh>
        <sphereGeometry args={[1.1, 32, 32]} />
        <meshBasicMaterial color="#00f5ff" transparent opacity={0.04} side={THREE.BackSide} />
      </mesh>

      {/* Outer glow */}
      <mesh>
        <sphereGeometry args={[1.6, 32, 32]} />
        <meshBasicMaterial color="#0066ff" transparent opacity={0.02} side={THREE.BackSide} />
      </mesh>

      {/* Orbiting rings */}
      <mesh ref={ring1Ref} material={ringMat}>
        <torusGeometry args={[1.5, 0.008, 8, 120]} />
      </mesh>
      <mesh ref={ring2Ref} material={ringMat2}>
        <torusGeometry args={[1.8, 0.006, 8, 120]} />
      </mesh>
      <mesh ref={ring3Ref} material={ringMat3}>
        <torusGeometry args={[2.2, 0.005, 8, 120]} />
      </mesh>

      {/* Particle field */}
      <points ref={particlesRef} geometry={particles} material={particleMaterial} />

      {/* Point lights for glow */}
      <pointLight color="#00f5ff" intensity={3} distance={8} />
      <pointLight color="#8b00ff" intensity={1.5} distance={6} position={[2, 1, 0]} />
    </group>
  );
}
