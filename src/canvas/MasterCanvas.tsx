'use client';

import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import SpaceEnvironment from './SpaceEnvironment';
import AIOrb from './AIOrb';
import CinematicPlanet from './CinematicPlanet';
import CameraRig from './CameraRig';

export default function MasterCanvas() {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        background: '#050510',
        pointerEvents: 'none',
      }}
    >
      <Canvas
        camera={{ position: [0, 0.5, 14], fov: 58, near: 0.1, far: 600 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
          alpha: false,
        }}
        dpr={[1, 1.5]}
        frameloop="always"
      >
        <Suspense fallback={null}>
          <CameraRig />
          <SpaceEnvironment />
          <AIOrb />
          <CinematicPlanet />
        </Suspense>
      </Canvas>
    </div>
  );
}
