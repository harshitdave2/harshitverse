'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function Environment() {
  const starsRef = useRef<THREE.Points>(null);
  const nebulaRef = useRef<THREE.Mesh>(null);
  const dustRef = useRef<THREE.Points>(null);

  // Main star field
  const starGeometry = useMemo(() => {
    const count = 12000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 40 + Math.random() * 120;

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.4;
      positions[i * 3 + 2] = r * Math.cos(phi);

      // Color variation
      const rand = Math.random();
      if (rand < 0.6) {
        colors[i * 3] = 1; colors[i * 3 + 1] = 1; colors[i * 3 + 2] = 1;
      } else if (rand < 0.8) {
        colors[i * 3] = 0.6; colors[i * 3 + 1] = 0.8; colors[i * 3 + 2] = 1;
      } else {
        colors[i * 3] = 1; colors[i * 3 + 1] = 0.9; colors[i * 3 + 2] = 0.7;
      }

      sizes[i] = Math.random() * 2.5 + 0.5;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    return geo;
  }, []);

  // Cosmic dust
  const dustGeometry = useMemo(() => {
    const count = 2000;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 60;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 60;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  const starMaterial = useMemo(() => new THREE.PointsMaterial({
    size: 0.12,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  }), []);

  const dustMaterial = useMemo(() => new THREE.PointsMaterial({
    size: 0.05,
    color: '#8b00ff',
    transparent: true,
    opacity: 0.15,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }), []);

  // Nebula shader
  const nebulaMaterial = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vPosition;
      void main() {
        vUv = uv;
        vPosition = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }
      
      void main() {
        vec2 uv = vUv;
        float n1 = noise(uv * 3.0 + uTime * 0.05);
        float n2 = noise(uv * 6.0 - uTime * 0.03);
        float n3 = noise(uv * 12.0 + uTime * 0.02);
        
        float nebula = n1 * 0.5 + n2 * 0.3 + n3 * 0.2;
        nebula = smoothstep(0.3, 0.8, nebula);
        
        vec3 c1 = vec3(0.0, 0.1, 0.4);   // deep blue
        vec3 c2 = vec3(0.2, 0.0, 0.5);   // purple
        vec3 c3 = vec3(0.0, 0.3, 0.3);   // teal
        
        vec3 color = mix(c1, c2, n1);
        color = mix(color, c3, n2 * 0.4);
        
        float alpha = nebula * 0.12;
        
        // Radial fade
        vec2 centered = vUv - 0.5;
        float radial = 1.0 - smoothstep(0.2, 0.5, length(centered));
        alpha *= radial;
        
        gl_FragColor = vec4(color, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  }), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    nebulaMaterial.uniforms.uTime.value = t;

    if (starsRef.current) {
      starsRef.current.rotation.y = t * 0.005;
    }
    if (dustRef.current) {
      dustRef.current.rotation.y = -t * 0.003;
      dustRef.current.rotation.x = t * 0.002;
    }
  });

  return (
    <>
      {/* Star field */}
      <points ref={starsRef} geometry={starGeometry} material={starMaterial} />

      {/* Cosmic dust */}
      <points ref={dustRef} geometry={dustGeometry} material={dustMaterial} />

      {/* Nebula planes */}
      <mesh ref={nebulaRef} material={nebulaMaterial} position={[0, -5, -30]} rotation={[-0.3, 0, 0]}>
        <planeGeometry args={[80, 80, 1, 1]} />
      </mesh>
      <mesh material={nebulaMaterial} position={[-20, 5, -20]} rotation={[0.2, 0.5, 0]}>
        <planeGeometry args={[60, 60, 1, 1]} />
      </mesh>
      <mesh material={nebulaMaterial} position={[25, -3, -15]} rotation={[-0.1, -0.4, 0]}>
        <planeGeometry args={[50, 50, 1, 1]} />
      </mesh>

      {/* Ambient light */}
      <ambientLight intensity={0.1} color="#001122" />
      <pointLight position={[0, 0, 0]} intensity={2} color="#00f5ff" distance={20} />
    </>
  );
}
