'use client';

import { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useUniverse } from '@/store/universe';

export type PlanetPreset = 'skills' | 'projects' | 'research' | 'hidden';

const PRESETS: Record<PlanetPreset, {
  surfaceColor: [number,number,number];
  deepColor:    [number,number,number];
  atmosphere:   [number,number,number];
  cloudColor:   [number,number,number];
  displacement: number;
  noiseScale:   number;
  lightDir:     [number,number,number];
}> = {
  skills: {
    surfaceColor: [0.65, 0.80, 1.00],
    deepColor:    [0.05, 0.15, 0.55],
    atmosphere:   [0.40, 0.80, 1.00],
    cloudColor:   [0.85, 0.92, 1.00],
    displacement: 0.06,
    noiseScale:   2.8,
    lightDir:     [1, 0.6, 0.8],
  },
  projects: {
    surfaceColor: [0.50, 0.10, 0.75],
    deepColor:    [0.12, 0.02, 0.30],
    atmosphere:   [0.60, 0.20, 1.00],
    cloudColor:   [0.75, 0.45, 1.00],
    displacement: 0.04,
    noiseScale:   1.8,
    lightDir:     [0.8, 0.5, 1.0],
  },
  research: {
    surfaceColor: [0.80, 0.62, 0.30],
    deepColor:    [0.35, 0.20, 0.08],
    atmosphere:   [1.00, 0.72, 0.30],
    cloudColor:   [0.95, 0.82, 0.60],
    displacement: 0.14,
    noiseScale:   4.5,
    lightDir:     [1, 0.7, 0.3],
  },
  hidden: {
    surfaceColor: [0, 0, 0],
    deepColor:    [0, 0, 0],
    atmosphere:   [0, 0, 0],
    cloudColor:   [0, 0, 0],
    displacement: 0,
    noiseScale:   1,
    lightDir:     [1, 1, 1],
  },
};

// Section → which preset to show (and position)
const SECTION_PLANET: Record<number, { preset: PlanetPreset; pos: [number,number,number]; size: number }> = {
  2: { preset: 'skills',   pos: [3.5, 0, -2],  size: 2.2 },
  3: { preset: 'projects', pos: [4.0, 0.5, 0], size: 3.0 },
  4: { preset: 'research', pos: [-4.0, 0, -1], size: 2.0 },
};

const VERTEX = `
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vElevation;
  uniform float uTime;
  uniform float uNoiseScale;
  uniform float uDisplacement;

  float hash(vec3 p){
    p = fract(p * vec3(443.897,441.423,437.195));
    p += dot(p, p.yxz+19.19);
    return fract((p.x+p.y)*p.z);
  }
  float noise(vec3 p){
    vec3 i=floor(p),f=fract(p);
    f=f*f*(3.0-2.0*f);
    return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),
                   mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),
                   mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
  }
  float fbm(vec3 p){
    float v=0.0,a=0.5;
    for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.1; a*=0.5; }
    return v;
  }

  void main(){
    vNormal = normal;
    float elev = fbm(position * uNoiseScale) * uDisplacement;
    vElevation = elev;
    vec3 disp = position + normal * elev;
    vWorldPos = (modelMatrix * vec4(disp,1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(disp,1.0);
  }
`;

const FRAGMENT = `
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vElevation;
  uniform float uTime;
  uniform vec3  uSurfaceColor;
  uniform vec3  uDeepColor;
  uniform vec3  uAtmosphere;
  uniform vec3  uLightDir;

  void main(){
    vec3 normal   = normalize(vNormal);
    vec3 viewDir  = normalize(cameraPosition - vWorldPos);
    vec3 lightDir = normalize(uLightDir);

    // Diffuse — wrap lighting for softer terminator
    float wrap = 0.3;
    float NdotL = dot(normal, lightDir);
    float diffuse = clamp((NdotL+wrap)/(1.0+wrap), 0.0, 1.0);

    // Surface color from elevation
    float t = smoothstep(-0.04, 0.06, vElevation);
    vec3 surface = mix(uDeepColor, uSurfaceColor, t);

    // Night-side subtle emission
    float nightSide = clamp(-NdotL*2.0, 0.0, 1.0);
    vec3 nightEmit = uDeepColor * 0.15 * nightSide;

    // Atmospheric rim (Rayleigh-inspired)
    float rim = pow(1.0 - max(dot(normal, viewDir), 0.0), 4.5);
    vec3 atmo = uAtmosphere * rim;

    // Specular highlight (simple Blinn-Phong)
    vec3 halfDir = normalize(lightDir + viewDir);
    float spec = pow(max(dot(normal, halfDir), 0.0), 40.0) * 0.25;

    vec3 color = surface * (diffuse*0.85 + 0.1) + atmo*1.2 + nightEmit + spec;
    gl_FragColor = vec4(color, 1.0);
  }
`;

const CLOUD_VERT = `
  varying vec2 vUv;
  void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }
`;
const CLOUD_FRAG = `
  varying vec2 vUv;
  uniform float uTime;
  uniform vec3  uCloudColor;
  uniform float uEnergy;

  float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); }
  float noise(vec2 p){
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.0-2.0*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
               mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
  }

  void main(){
    float cloud = noise(vUv*4.0+vec2(uTime*0.018,0.0))*0.5
                + noise(vUv*8.0-vec2(uTime*0.01,0.0))*0.3
                + noise(vUv*16.0)*0.2;
    cloud = smoothstep(0.45, 0.75, cloud);
    gl_FragColor = vec4(uCloudColor, cloud * 0.4 * uEnergy);
  }
`;

export default function CinematicPlanet() {
  const { invalidate } = useThree();
  const groupRef  = useRef<THREE.Group>(null);
  const cloudRef  = useRef<THREE.Mesh>(null);
  const stateRef  = useRef<{ preset: PlanetPreset; pos: [number,number,number]; size: number; visible: boolean }>({
    preset: 'hidden', pos: [0,0,0], size: 2.0, visible: false,
  });

  const mat = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      uTime:         { value: 0 },
      uNoiseScale:   { value: 2.8 },
      uDisplacement: { value: 0.06 },
      uSurfaceColor: { value: new THREE.Color(...PRESETS.skills.surfaceColor) },
      uDeepColor:    { value: new THREE.Color(...PRESETS.skills.deepColor) },
      uAtmosphere:   { value: new THREE.Color(...PRESETS.skills.atmosphere) },
      uLightDir:     { value: new THREE.Vector3(...PRESETS.skills.lightDir).normalize() },
    },
    vertexShader:   VERTEX,
    fragmentShader: FRAGMENT,
  }), []);

  const cloudMat = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      uTime:       { value: 0 },
      uCloudColor: { value: new THREE.Color(...PRESETS.skills.cloudColor) },
      uEnergy:     { value: 0.0 },
    },
    vertexShader:   CLOUD_VERT,
    fragmentShader: CLOUD_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
  }), []);

  useEffect(() => {
    return useUniverse.subscribe(
      (s) => s.activeSection,
      (section) => {
        const cfg = SECTION_PLANET[section];
        if (cfg) {
          const p = PRESETS[cfg.preset];
          stateRef.current = { ...cfg, visible: true };

          mat.uniforms.uNoiseScale.value   = p.noiseScale;
          mat.uniforms.uDisplacement.value = p.displacement;
          mat.uniforms.uSurfaceColor.value.set(...p.surfaceColor);
          mat.uniforms.uDeepColor.value.set(...p.deepColor);
          mat.uniforms.uAtmosphere.value.set(...p.atmosphere);
          mat.uniforms.uLightDir.value.set(...p.lightDir).normalize();
          cloudMat.uniforms.uCloudColor.value.set(...p.cloudColor);
        } else {
          stateRef.current.visible = false;
        }
        invalidate();
      }
    );
  }, [mat, cloudMat, invalidate]);

  useFrame((_, delta) => {
    const t = mat.uniforms.uTime.value + delta;
    mat.uniforms.uTime.value    = t;
    cloudMat.uniforms.uTime.value = t;

    const { visible, pos, size } = stateRef.current;
    const targetEnergy = visible ? 1.0 : 0.0;
    cloudMat.uniforms.uEnergy.value += (targetEnergy - cloudMat.uniforms.uEnergy.value) * (1 - Math.pow(0.02, delta));

    if (groupRef.current) {
      // Smooth position
      groupRef.current.position.lerp(new THREE.Vector3(...pos), 1 - Math.pow(0.04, delta));
      // Slow rotation
      groupRef.current.rotation.y += delta * 0.04;
      // Scale in/out
      const targetScale = visible ? size : 0.01;
      groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 1 - Math.pow(0.03, delta));
    }
    if (cloudRef.current) {
      cloudRef.current.rotation.y += delta * 0.018;
    }
  });

  return (
    <group ref={groupRef} scale={[0.01, 0.01, 0.01]}>
      {/* Planet surface */}
      <mesh material={mat}>
        <sphereGeometry args={[1, 96, 96]} />
      </mesh>

      {/* Cloud layer */}
      <mesh ref={cloudRef} material={cloudMat}>
        <sphereGeometry args={[1.022, 64, 64]} />
      </mesh>

      {/* Atmosphere glow (large back-face sphere) */}
      <mesh>
        <sphereGeometry args={[1.12, 32, 32]} />
        <meshBasicMaterial color="#7B88FF" transparent opacity={0.04} side={THREE.BackSide} />
      </mesh>

      {/* Planet key light */}
      <pointLight color="#FFF4E0" intensity={3} distance={10} position={[4, 2, 3]} />
    </group>
  );
}
