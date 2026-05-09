'use client';

import { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useUniverse } from '@/store/universe';

/**
 * Mood presets — 7 entries matching real sections
 * nebula: [r,g,b] additive color, opacity: nebula strength, stars: star brightness
 * ambientColor: hex for ambient fill light shift, ambientIntensity: 0-1
 */
const MOODS = [
  { nebula: [0.01, 0.01, 0.05], opacity: 0.0,  stars: 0.30, ambientColor: '#010118', ambientI: 0.06 }, // 0 Hero
  { nebula: [0.00, 0.08, 0.20], opacity: 0.16, stars: 0.60, ambientColor: '#001833', ambientI: 0.10 }, // 1 AI Core — cyan
  { nebula: [0.02, 0.08, 0.18], opacity: 0.14, stars: 0.75, ambientColor: '#001B35', ambientI: 0.09 }, // 2 Skills — cool cyan
  { nebula: [0.12, 0.02, 0.24], opacity: 0.20, stars: 0.95, ambientColor: '#0D0022', ambientI: 0.08 }, // 3 Projects — deep purple
  { nebula: [0.20, 0.10, 0.02], opacity: 0.16, stars: 0.70, ambientColor: '#1A0C00', ambientI: 0.08 }, // 4 Research — warm gold
  { nebula: [0.00, 0.04, 0.01], opacity: 0.06, stars: 0.18, ambientColor: '#000802', ambientI: 0.05 }, // 5 Terminal — dark green void
  { nebula: [0.00, 0.07, 0.18], opacity: 0.12, stars: 0.45, ambientColor: '#001020', ambientI: 0.07 }, // 6 Contact — soft blue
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
  const ambientRef  = useRef<THREE.AmbientLight>(null);
  const ptLightRef  = useRef<THREE.PointLight>(null);
  const targetAmbientColor = useRef(new THREE.Color(MOODS[0].ambientColor));
  const currentAmbientColor = useRef(new THREE.Color(MOODS[0].ambientColor));

  useEffect(() => {
    return useUniverse.subscribe(
      (s) => s.activeSection,
      (section) => {
        const idx = Math.min(section, MOODS.length - 1);
        currentMood.current = MOODS[idx];
        targetAmbientColor.current.set(MOODS[idx].ambientColor);
        invalidate();
      }
    );
  }, [invalidate]);

  useFrame((_, delta) => {
    nebulaMat.uniforms.uTime.value += delta * 0.4;

    const target = currentMood.current;
    // Slower lerp = more cinematic mood transitions
    const lf = 1 - Math.pow(0.015, delta);

    const nc = nebulaMat.uniforms.uColor.value as THREE.Color;
    nc.r += (target.nebula[0] - nc.r) * lf;
    nc.g += (target.nebula[1] - nc.g) * lf;
    nc.b += (target.nebula[2] - nc.b) * lf;

    nebulaMat.uniforms.uOpacity.value += (target.opacity - nebulaMat.uniforms.uOpacity.value) * lf;
    starMat.opacity += (target.stars * 0.85 - starMat.opacity) * lf;

    // Lerp ambient color for mood shift
    currentAmbientColor.current.lerp(targetAmbientColor.current, lf);
    if (ambientRef.current) {
      ambientRef.current.color.copy(currentAmbientColor.current);
      ambientRef.current.intensity += (target.ambientI - ambientRef.current.intensity) * lf;
    }
  });

  return (
    <>
      <points geometry={starGeo} material={starMat} />
      {/* Main nebula behind content */}
      <mesh material={nebulaMat} position={[0, -8, -50]} rotation={[-0.25, 0, 0]}>
        <planeGeometry args={[140, 110, 1, 1]} />
      </mesh>
      {/* Secondary nebula off-center */}
      <mesh material={nebulaMat} position={[-30, 10, -38]} rotation={[0.15, 0.4, 0]}>
        <planeGeometry args={[90, 75, 1, 1]} />
      </mesh>
      {/* Ambient light — mood-driven color */}
      <ambientLight ref={ambientRef} intensity={0.06} color="#010118" />
      {/* Subtle scene fill from orb */}
      <pointLight ref={ptLightRef} position={[0, 0, 0]} intensity={0.4} color="#00C8FF" distance={25} />
    </>
  );
}
