'use client';

import { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useUniverse } from '@/store/universe';

// Energy states per section: [energy 0-1, colorTemp 0=cold/1=warm]
const ORB_STATES = [
  { energy: 0.0, colorTemp: 0.0 }, // 0 Hero — dormant
  { energy: 0.3, colorTemp: 0.0 }, // 1 AI Core — awakening
  { energy: 0.55, colorTemp: 0.2 }, // 2 Skills
  { energy: 0.85, colorTemp: 0.3 }, // 3 Projects — fully active
  { energy: 0.7, colorTemp: 0.5 },  // 4 Research
  { energy: 0.2, colorTemp: 0.0 },  // 5 Terminal — minimal
  { energy: 0.6, colorTemp: 0.6 },  // 6 AI Chat — communication mode
  { energy: 0.9, colorTemp: 0.8 },  // 7 Contact — max
];

export default function AIOrb() {
  const { invalidate } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const energyRef = useRef({ energy: 0.0, colorTemp: 0.0 });

  // Core material
  const coreMat = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      uTime:      { value: 0 },
      uEnergy:    { value: 0.0 },
      uColorTemp: { value: 0.0 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vPosition;
      uniform float uTime;
      uniform float uEnergy;

      float noise(vec3 p){
        return sin(p.x*3.0+uTime)*sin(p.y*2.5+uTime*0.7)*sin(p.z*2.0+uTime*0.5);
      }

      void main(){
        vNormal   = normal;
        vPosition = position;
        float n = noise(position*1.8) * 0.06 * max(uEnergy, 0.05);
        vec3  d = position + normal * n;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(d, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;
      varying vec3 vPosition;
      uniform float uTime;
      uniform float uEnergy;
      uniform float uColorTemp;

      void main(){
        vec3 normal = normalize(vNormal);
        float fresnel = pow(1.0 - abs(dot(normal, vec3(0,0,1))), 3.0);

        // Cold = cyan/blue, warm = white/gold
        vec3 cold = vec3(0.0, 0.72, 1.0);
        vec3 warm = vec3(0.9, 0.95, 1.0);
        vec3 baseColor = mix(cold, warm, uColorTemp);

        float t = sin(uTime*0.5)*0.5+0.5;
        vec3 color = mix(baseColor, vec3(0.02,0.1,0.5), t*0.4);
        color += fresnel * baseColor * 1.8;

        float pulse = sin(uTime * (1.5 + uEnergy*2.0)) * 0.08 * uEnergy + 0.92;
        float brightness = 0.15 + uEnergy * 0.85;
        gl_FragColor = vec4(color * pulse * brightness, 0.88 + fresnel*0.12);
      }
    `,
    transparent: true,
  }), []);

  // Ring material (reused)
  const ringMat = useMemo(() => new THREE.MeshBasicMaterial({
    color: '#00C8FF', transparent: true, opacity: 0.35, side: THREE.DoubleSide,
  }), []);
  const ringMat2 = useMemo(() => new THREE.MeshBasicMaterial({
    color: '#7B2FBE', transparent: true, opacity: 0.25, side: THREE.DoubleSide,
  }), []);

  // Particle halo
  const particleGeo = useMemo(() => {
    const count = 200;
    const pos   = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi   = Math.acos(2 * Math.random() - 1);
      const r     = 1.4 + Math.random() * 1.8;
      pos[i*3]   = r * Math.sin(phi) * Math.cos(theta);
      pos[i*3+1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i*3+2] = r * Math.cos(phi);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  const particleMat = useMemo(() => new THREE.PointsMaterial({
    size: 0.025, color: '#00C8FF', transparent: true, opacity: 0.5,
    blending: THREE.AdditiveBlending, depthWrite: false,
  }), []);

  useEffect(() => {
    return useUniverse.subscribe(
      (s) => s.activeSection,
      (section) => {
        Object.assign(energyRef.current, ORB_STATES[section]);
        invalidate();
      }
    );
  }, [invalidate]);

  useFrame((_, delta) => {
    const t = coreMat.uniforms.uTime.value + delta;
    coreMat.uniforms.uTime.value = t;

    const lf = 1 - Math.pow(0.03, delta);
    coreMat.uniforms.uEnergy.value    += (energyRef.current.energy    - coreMat.uniforms.uEnergy.value)    * lf;
    coreMat.uniforms.uColorTemp.value += (energyRef.current.colorTemp - coreMat.uniforms.uColorTemp.value) * lf;

    const energy = coreMat.uniforms.uEnergy.value;
    ringMat.opacity  = 0.1 + energy * 0.35;
    ringMat2.opacity = 0.05 + energy * 0.25;
    particleMat.opacity = energy * 0.55;

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * (0.3 + energy * 0.4);
      ring1Ref.current.rotation.x = Math.PI / 4 + Math.sin(t * 0.3) * 0.1;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y = t * (0.2 + energy * 0.3);
      ring2Ref.current.rotation.x = Math.PI / 3 + Math.cos(t * 0.2) * 0.1;
    }
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.04;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* Core sphere */}
      <mesh material={coreMat}>
        <sphereGeometry args={[0.82, 64, 64]} />
      </mesh>

      {/* Inner glow halo */}
      <mesh>
        <sphereGeometry args={[1.05, 24, 24]} />
        <meshBasicMaterial color="#00C8FF" transparent opacity={0.03} side={THREE.BackSide} />
      </mesh>

      {/* Outer atmosphere */}
      <mesh>
        <sphereGeometry args={[1.55, 24, 24]} />
        <meshBasicMaterial color="#0044AA" transparent opacity={0.015} side={THREE.BackSide} />
      </mesh>

      {/* Orbiting rings */}
      <mesh ref={ring1Ref} material={ringMat}>
        <torusGeometry args={[1.45, 0.007, 8, 128]} />
      </mesh>
      <mesh ref={ring2Ref} material={ringMat2}>
        <torusGeometry args={[1.85, 0.005, 8, 128]} />
      </mesh>

      {/* Particle halo */}
      <points geometry={particleGeo} material={particleMat} />

      {/* Point light — energy-driven */}
      <pointLight color="#00C8FF" intensity={2.5} distance={9} />
      <pointLight color="#7B2FBE" intensity={1.0} distance={6} position={[2, 1, 0]} />
    </group>
  );
}
