'use client';

import { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useUniverse } from '@/store/universe';

// Mood presets per section [nebulaColor, nebulaOpacity, starBrightness]
const MOODS = [
  { nebula: [0.01, 0.01, 0.04], opacity: 0.0,  stars: 0.35 }, // 0 Hero — void
  { nebula: [0.00, 0.08, 0.18], opacity: 0.14, stars: 0.65 }, // 1 AI Core — cyan
  { nebula: [0.00, 0.10, 0.12], opacity: 0.12, stars: 0.80 }, // 2 Skills — teal
  { nebula: [0.10, 0.02, 0.22], opacity: 0.18, stars: 1.00 }, // 3 Projects — purple
  { nebula: [0.18, 0.09, 0.02], opacity: 0.13, stars: 0.72 }, // 4 Research — gold
  { nebula: [0.01, 0.01, 0.03], opacity: 0.04, stars: 0.22 }, // 5 Terminal — void
  { nebula: [0.00, 0.07, 0.16], opacity: 0.10, stars: 0.50 }, // 6 AI Chat — cyan soft
  { nebula: [0.08, 0.02, 0.20], opacity: 0.20, stars: 0.90 }, // 7 Contact — portal
];

export default function SpaceEnvironment() {
  const { invalidate } = useThree();

  // ── Star field (instanced points) ──────────────────────────────────────────
  const starGeo = useMemo(() => {
    const count = 4000;
    const pos   = new Float32Array(count * 3);
    const col   = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi   = Math.acos(2 * Math.random() - 1);
      const r     = 50 + Math.random() * 120;

      pos[i*3]   = r * Math.sin(phi) * Math.cos(theta);
      pos[i*3+1] = r * Math.sin(phi) * Math.sin(theta) * 0.5;
      pos[i*3+2] = r * Math.cos(phi);

      const rand = Math.random();
      if (rand < 0.6) { col[i*3]=1; col[i*3+1]=1; col[i*3+2]=1; }
      else if (rand < 0.8) { col[i*3]=0.6; col[i*3+1]=0.85; col[i*3+2]=1; }
      else { col[i*3]=1; col[i*3+1]=0.9; col[i*3+2]=0.7; }
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color',    new THREE.BufferAttribute(col, 3));
    return g;
  }, []);

  const starMat = useMemo(() => new THREE.PointsMaterial({
    size: 0.11,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  }), []);

  // ── Nebula (one animated shader plane) ────────────────────────────────────
  const nebulaMat = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      uTime:    { value: 0 },
      uColor:   { value: new THREE.Color(0.01, 0.01, 0.04) },
      uOpacity: { value: 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform vec3  uColor;
      uniform float uOpacity;

      float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                   mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
      }

      void main(){
        float n = noise(vUv*4.0+uTime*0.04)*0.5
                + noise(vUv*8.0-uTime*0.02)*0.3
                + noise(vUv*16.0+uTime*0.01)*0.2;
        n = smoothstep(0.3, 0.85, n);
        vec2 c = vUv - 0.5;
        float radial = 1.0 - smoothstep(0.15, 0.5, length(c));
        float alpha = n * uOpacity * radial;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  }), []);

  // Current mood lerp state (refs — no re-render)
  const currentMood = useRef({ ...MOODS[0] });

  useEffect(() => {
    return useUniverse.subscribe(
      (s) => s.activeSection,
      (section) => {
        currentMood.current = MOODS[section];
        invalidate();
      }
    );
  }, [invalidate]);

  useFrame((_, delta) => {
    nebulaMat.uniforms.uTime.value += delta * 0.5;

    const target = currentMood.current;
    const lf = 1 - Math.pow(0.02, delta);

    const nc = nebulaMat.uniforms.uColor.value as THREE.Color;
    nc.r += (target.nebula[0] - nc.r) * lf;
    nc.g += (target.nebula[1] - nc.g) * lf;
    nc.b += (target.nebula[2] - nc.b) * lf;

    nebulaMat.uniforms.uOpacity.value += (target.opacity - nebulaMat.uniforms.uOpacity.value) * lf;
    starMat.opacity += (target.stars * 0.9 - starMat.opacity) * lf;
  });

  return (
    <>
      <points geometry={starGeo} material={starMat} />
      <mesh material={nebulaMat} position={[0, -5, -40]} rotation={[-0.3, 0, 0]}>
        <planeGeometry args={[120, 100, 1, 1]} />
      </mesh>
      <mesh material={nebulaMat} position={[-25, 8, -30]} rotation={[0.2, 0.5, 0]}>
        <planeGeometry args={[80, 70, 1, 1]} />
      </mesh>
      <ambientLight intensity={0.06} color="#010118" />
      <pointLight position={[0, 0, 0]} intensity={0.5} color="#00C8FF" distance={30} />
    </>
  );
}
