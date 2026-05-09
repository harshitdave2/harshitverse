'use client';

import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useUniverse } from '@/store/universe';

/**
 * Camera keyframes — one per real section (7 total).
 * Philosophy: stable, cinematic, premium. No floaty drifting.
 * Planets are pushed off-axis (side/background) so camera doesn't orbit them.
 */
const CAMERA_KEYFRAMES: Array<{
  pos: [number, number, number];
  target: [number, number, number];
}> = [
  // 0 — Hero: wide reveal, orb center-stage
  { pos: [0, 0.5, 14],   target: [0, 0, 0]    },
  // 1 — AI Core: closer to orb, slightly elevated
  { pos: [0, 0.8, 8.5],  target: [0, 0.3, 0]  },
  // 2 — Skills: camera drifts right, looks toward skill planet (far right)
  { pos: [1.5, 0.5, 12], target: [0, 0.2, 0]  },
  // 3 — Projects: camera shifts left, slight elevation, purple zone
  { pos: [-1.2, 0.2, 11],target: [0.5, 0, 0]  },
  // 4 — Research: camera left offset, looks toward warm research planet
  { pos: [1.0, 0.8, 11], target: [-0.5, 0, 0] },
  // 5 — Terminal: camera pulls in, lower angle, darker energy
  { pos: [0, -0.2, 7.5], target: [0, 0, 0]    },
  // 6 — Contact: wide, centered, gentle upward tilt
  { pos: [0, 1.0, 13],   target: [0, 0, 0]    },
];

export default function CameraRig() {
  const targetPos    = useRef(new THREE.Vector3(0, 0.5, 14));
  const targetLookAt = useRef(new THREE.Vector3(0, 0, 0));
  const currentLookAt = useRef(new THREE.Vector3(0, 0, 0));

  useEffect(() => {
    return useUniverse.subscribe(
      (s) => s.activeSection,
      (section) => {
        const kf = CAMERA_KEYFRAMES[Math.min(section, CAMERA_KEYFRAMES.length - 1)];
        targetPos.current.set(...kf.pos);
        targetLookAt.current.set(...kf.target);
      }
    );
  }, []);

  useFrame(({ camera }, delta) => {
    // Smooth, stable lerp — slower factor for cinematic premium feel
    const lerpFactor = 1 - Math.pow(0.025, delta);

    camera.position.lerp(targetPos.current, lerpFactor);

    // Separately lerp the lookAt so it transitions smoothly too
    currentLookAt.current.lerp(targetLookAt.current, lerpFactor);
    camera.lookAt(currentLookAt.current);
  });

  return null;
}
