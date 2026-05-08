'use client';

import { Suspense, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerformanceMonitor, AdaptiveDpr } from '@react-three/drei';
import { EffectComposer, Bloom, ChromaticAberration, Vignette } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';
import Environment from './Environment';
import AICore from './AICore';
import PlanetSystem from './PlanetSystem';
import { useUniverse } from '@/store/universe';

function SceneContent() {
  const phase = useUniverse((s) => s.phase);

  return (
    <>
      <Environment />
      <AICore />
      <PlanetSystem />

      {/* Post processing */}
      <EffectComposer>
        <Bloom
          intensity={1.8}
          luminanceThreshold={0.1}
          luminanceSmoothing={0.9}
          blendFunction={BlendFunction.ADD}
        />
        <ChromaticAberration
          blendFunction={BlendFunction.NORMAL}
          offset={new THREE.Vector2(0.0005, 0.0005)}
          radialModulation={false}
          modulationOffset={0.5}
        />
        <Vignette eskil={false} offset={0.4} darkness={0.6} />
      </EffectComposer>

      <OrbitControls
        makeDefault
        enablePan={false}
        minDistance={3}
        maxDistance={25}
        minPolarAngle={Math.PI * 0.2}
        maxPolarAngle={Math.PI * 0.8}
        dampingFactor={0.05}
        enableDamping
        autoRotate={phase === 'galaxy'}
        autoRotateSpeed={0.3}
      />
    </>
  );
}

export default function GalaxyScene() {
  return (
    <div className="fixed inset-0" style={{ background: '#000008' }}>
      <Canvas
        camera={{ position: [0, 3, 12], fov: 60, near: 0.1, far: 500 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.2,
        }}
        shadows
        dpr={[1, 2]}
      >
        <PerformanceMonitor>
          <AdaptiveDpr pixelated />
          <Suspense fallback={null}>
            <SceneContent />
          </Suspense>
        </PerformanceMonitor>
      </Canvas>
    </div>
  );
}
