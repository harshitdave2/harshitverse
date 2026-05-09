'use client';

import { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useUniverse } from '@/store/universe';

export type PlanetPreset = 'skills' | 'projects' | 'research' | 'hidden';

const PRESETS: Record<PlanetPreset, {
  surfaceColor: [number,number,number];
  deepColor:    [number,number,number];
  midColor:     [number,number,number]; // new mid-tone for terrain breakup
  atmosphere:   [number,number,number];
  cloudColor:   [number,number,number];
  displacement: number;
  noiseScale:   number;
  roughness:    number;  // terrain roughness variation
  lightDir:     [number,number,number];
  atmoDensity:  number;  // atmospheric edge thickness
}> = {
  skills: {
    surfaceColor: [0.55, 0.75, 1.00],
    deepColor:    [0.04, 0.12, 0.45],
    midColor:     [0.20, 0.50, 0.85],
    atmosphere:   [0.30, 0.70, 1.00],
    cloudColor:   [0.80, 0.90, 1.00],
    displacement: 0.08,
    noiseScale:   3.2,
    roughness:    0.65,
    lightDir:     [1, 0.6, 0.8],
    atmoDensity:  1.4,
  },
  projects: {
    surfaceColor: [0.48, 0.08, 0.70],
    deepColor:    [0.10, 0.01, 0.25],
    midColor:     [0.30, 0.05, 0.50],
    atmosphere:   [0.55, 0.15, 1.00],
    cloudColor:   [0.70, 0.40, 1.00],
    displacement: 0.06,
    noiseScale:   2.2,
    roughness:    0.50,
    lightDir:     [0.8, 0.5, 1.0],
    atmoDensity:  1.6,
  },
  research: {
    surfaceColor: [0.75, 0.55, 0.22],
    deepColor:    [0.30, 0.15, 0.04],
    midColor:     [0.55, 0.35, 0.12],
    atmosphere:   [1.00, 0.65, 0.22],
    cloudColor:   [0.92, 0.78, 0.50],
    displacement: 0.16,
    noiseScale:   5.0,
    roughness:    0.80,
    lightDir:     [1, 0.7, 0.3],
    atmoDensity:  1.2,
  },
  hidden: {
    surfaceColor: [0, 0, 0],
    deepColor:    [0, 0, 0],
    midColor:     [0, 0, 0],
    atmosphere:   [0, 0, 0],
    cloudColor:   [0, 0, 0],
    displacement: 0,
    noiseScale:   1,
    roughness:    0,
    lightDir:     [1, 1, 1],
    atmoDensity:  0,
  },
};

/**
 * SAFE ZONE PLANET POSITIONS
 * Planets sit in the background/side — never directly behind text.
 * Large Z-depth pushes them far from the camera.
 * X offset keeps them in peripheral vision only.
 */
const SECTION_PLANET: Record<number, { preset: PlanetPreset; pos: [number,number,number]; size: number }> = {
  2: { preset: 'skills',   pos: [6.5,  -1.5, -6], size: 1.8 },  // far right, below center
  3: { preset: 'projects', pos: [7.0,   0.5, -4], size: 2.0 },  // far right, mid
  4: { preset: 'research', pos: [-6.5,  0.8, -5], size: 1.6 },  // far left, slightly above
};

// ── Vertex Shader — Cinematic terrain with roughness variation ─────────────────
const VERTEX = `
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vElevation;
  varying float vRoughness;
  uniform float uTime;
  uniform float uNoiseScale;
  uniform float uDisplacement;
  uniform float uRoughness;

  float hash(vec3 p){
    p = fract(p * vec3(443.897, 441.423, 437.195));
    p += dot(p, p.yxz + 19.19);
    return fract((p.x + p.y) * p.z);
  }

  float noise(vec3 p){
    vec3 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i+vec3(1,0,0)), f.x),
          mix(hash(i+vec3(0,1,0)), hash(i+vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i+vec3(0,0,1)), hash(i+vec3(1,0,1)), f.x),
          mix(hash(i+vec3(0,1,1)), hash(i+vec3(1,1,1)), f.x), f.y), f.z
    );
  }

  // FBM with roughness control — higher roughness = more octave detail
  float fbm(vec3 p, float rough){
    float v = 0.0, a = 0.5;
    mat3 rot = mat3(0.8, 0.6, 0.0, -0.6, 0.8, 0.0, 0.0, 0.0, 1.0);
    for(int i = 0; i < 6; i++){
      v += a * noise(p);
      p = rot * p * 2.1;
      a *= (0.38 + rough * 0.14); // roughness varies amplitude decay
    }
    return v;
  }

  void main(){
    vNormal = normal;
    float elev = fbm(position * uNoiseScale, uRoughness) * uDisplacement;
    // Add subtle high-frequency breakup for surface texture
    elev += noise(position * uNoiseScale * 5.0) * uDisplacement * 0.18;
    vElevation = elev;
    vRoughness = uRoughness;
    vec3 disp = position + normal * elev;
    vWorldPos = (modelMatrix * vec4(disp, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(disp, 1.0);
  }
`;

// ── Fragment Shader — 3-tone terrain + atmospheric scattering + haze ──────────
const FRAGMENT = `
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vElevation;
  varying float vRoughness;
  uniform float uTime;
  uniform vec3  uSurfaceColor;
  uniform vec3  uDeepColor;
  uniform vec3  uMidColor;
  uniform vec3  uAtmosphere;
  uniform vec3  uLightDir;
  uniform float uAtmoDensity;
  uniform float uFadeOpacity; // 0-1 for fade in/out

  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
  float noise2(vec2 p){
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x),
               mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
  }

  void main(){
    vec3 normal   = normalize(vNormal);
    vec3 viewDir  = normalize(cameraPosition - vWorldPos);
    vec3 lightDir = normalize(uLightDir);

    // Diffuse — wrap lighting
    float wrap   = 0.28;
    float NdotL  = dot(normal, lightDir);
    float diffuse = clamp((NdotL + wrap) / (1.0 + wrap), 0.0, 1.0);

    // 3-tone terrain: deep / mid / surface based on elevation
    float t1 = smoothstep(-0.05, 0.02, vElevation);
    float t2 = smoothstep(0.02,  0.08, vElevation);
    vec3 surface = mix(uDeepColor, uMidColor, t1);
    surface = mix(surface, uSurfaceColor, t2);

    // Micro-variation: 2D noise breakup on surface
    vec2 uv = vWorldPos.xy * 3.5 + uTime * 0.002;
    float microNoise = noise2(uv * 4.0) * 0.06 - 0.03;
    surface += microNoise;

    // Night-side subtle city-glow emission
    float nightSide = clamp(-NdotL * 2.0, 0.0, 1.0);
    vec3 nightEmit  = uDeepColor * 0.18 * nightSide;

    // Atmospheric rim — Rayleigh-inspired with density control
    float rimDot = 1.0 - max(dot(normal, viewDir), 0.0);
    float rim    = pow(rimDot, 3.5 / max(uAtmoDensity, 0.1));
    vec3 atmo    = uAtmosphere * rim * uAtmoDensity * 0.9;

    // Specular — subtle Blinn-Phong
    vec3 halfDir = normalize(lightDir + viewDir);
    float spec   = pow(max(dot(normal, halfDir), 0.0), 32.0) * 0.18;

    // Distance haze — fades surface toward atmosphere color at edges
    float edgeHaze = pow(rimDot, 1.8) * 0.35;

    vec3 color = surface * (diffuse * 0.82 + 0.12)
               + atmo * 1.15
               + nightEmit
               + spec
               + uAtmosphere * edgeHaze * 0.4;

    // Global fade for cinematic transition
    gl_FragColor = vec4(color, uFadeOpacity * (0.92 + rim * 0.08));
  }
`;

const CLOUD_VERT = `
  varying vec2 vUv;
  void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

const CLOUD_FRAG = `
  varying vec2 vUv;
  uniform float uTime;
  uniform vec3  uCloudColor;
  uniform float uEnergy;

  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x),
               mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
  }
  float fbm2(vec2 p){
    return noise(p) * 0.5 + noise(p * 2.1 + 3.7) * 0.28 + noise(p * 4.5 - 1.2) * 0.16 + noise(p * 9.0) * 0.06;
  }

  void main(){
    // Distorted cloud pattern for realism
    vec2 distort = vec2(
      noise(vUv * 3.0 + uTime * 0.012),
      noise(vUv * 3.0 - uTime * 0.008 + 5.3)
    ) * 0.12;
    float cloud = fbm2(vUv * 4.5 + vec2(uTime * 0.016, 0.0) + distort);
    cloud = smoothstep(0.42, 0.78, cloud);
    gl_FragColor = vec4(uCloudColor, cloud * 0.38 * uEnergy);
  }
`;

export default function CinematicPlanet() {
  const { invalidate } = useThree();
  const groupRef  = useRef<THREE.Group>(null);
  const cloudRef  = useRef<THREE.Mesh>(null);
  const stateRef  = useRef<{
    preset: PlanetPreset;
    pos: [number,number,number];
    size: number;
    visible: boolean;
    targetOpacity: number;
  }>({
    preset: 'hidden', pos: [0,0,0], size: 2.0, visible: false, targetOpacity: 0,
  });

  const mat = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      uTime:         { value: 0 },
      uNoiseScale:   { value: 3.2 },
      uDisplacement: { value: 0.08 },
      uRoughness:    { value: 0.65 },
      uSurfaceColor: { value: new THREE.Color(...PRESETS.skills.surfaceColor) },
      uDeepColor:    { value: new THREE.Color(...PRESETS.skills.deepColor) },
      uMidColor:     { value: new THREE.Color(...PRESETS.skills.midColor) },
      uAtmosphere:   { value: new THREE.Color(...PRESETS.skills.atmosphere) },
      uLightDir:     { value: new THREE.Vector3(...PRESETS.skills.lightDir).normalize() },
      uAtmoDensity:  { value: PRESETS.skills.atmoDensity },
      uFadeOpacity:  { value: 0.0 },
    },
    vertexShader:   VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    depthWrite: false,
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
          stateRef.current = { ...cfg, visible: true, targetOpacity: 1.0 };

          // Update all shader uniforms for new planet
          mat.uniforms.uNoiseScale.value      = p.noiseScale;
          mat.uniforms.uDisplacement.value    = p.displacement;
          mat.uniforms.uRoughness.value       = p.roughness;
          mat.uniforms.uAtmoDensity.value     = p.atmoDensity;
          mat.uniforms.uSurfaceColor.value.set(...p.surfaceColor);
          mat.uniforms.uDeepColor.value.set(...p.deepColor);
          mat.uniforms.uMidColor.value.set(...p.midColor);
          mat.uniforms.uAtmosphere.value.set(...p.atmosphere);
          mat.uniforms.uLightDir.value.set(...p.lightDir).normalize();
          cloudMat.uniforms.uCloudColor.value.set(...p.cloudColor);
        } else {
          stateRef.current.visible = false;
          stateRef.current.targetOpacity = 0.0;
        }
        invalidate();
      }
    );
  }, [mat, cloudMat, invalidate]);

  useFrame((_, delta) => {
    const t = mat.uniforms.uTime.value + delta;
    mat.uniforms.uTime.value      = t;
    cloudMat.uniforms.uTime.value = t;

    const { visible, pos, size, targetOpacity } = stateRef.current;
    const lf = 1 - Math.pow(0.025, delta);

    // Fade opacity in/out cinematically
    const currentOpacity = mat.uniforms.uFadeOpacity.value;
    mat.uniforms.uFadeOpacity.value += (targetOpacity - currentOpacity) * lf;
    cloudMat.uniforms.uEnergy.value  = mat.uniforms.uFadeOpacity.value * 0.9;

    if (groupRef.current) {
      // Smooth position transition
      groupRef.current.position.lerp(new THREE.Vector3(...pos), lf);
      // Gentle slow rotation — no aggressive spinning
      groupRef.current.rotation.y += delta * 0.025;
      // Scale: fade-driven — planet only appears when section is active
      const targetScale = visible ? size : 0.001;
      groupRef.current.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, targetScale),
        lf
      );
    }
    if (cloudRef.current) {
      cloudRef.current.rotation.y += delta * 0.012;
    }
  });

  return (
    <group ref={groupRef} scale={[0.001, 0.001, 0.001]}>
      {/* Planet surface — high-poly for smooth terrain */}
      <mesh material={mat}>
        <sphereGeometry args={[1, 128, 128]} />
      </mesh>

      {/* Cloud layer */}
      <mesh ref={cloudRef} material={cloudMat}>
        <sphereGeometry args={[1.025, 64, 64]} />
      </mesh>

      {/* Atmospheric scatter — back-face large sphere */}
      <mesh>
        <sphereGeometry args={[1.14, 32, 32]} />
        <meshBasicMaterial color="#7B88FF" transparent opacity={0.03} side={THREE.BackSide} depthWrite={false} />
      </mesh>

      {/* Outer haze — very large, very transparent — blends planet into environment */}
      <mesh>
        <sphereGeometry args={[1.45, 24, 24]} />
        <meshBasicMaterial color="#4466AA" transparent opacity={0.012} side={THREE.BackSide} depthWrite={false} />
      </mesh>

      {/* Soft key light — illuminates planet surface */}
      <pointLight color="#FFF4E0" intensity={2.5} distance={8} position={[4, 2, 3]} />
    </group>
  );
}
