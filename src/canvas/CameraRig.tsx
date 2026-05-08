'use client';

import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useUniverse } from '@/store/universe';

// Section camera keyframes
const CAMERA_KEYFRAMES = [
  { pos: [0, 0.5, 14] as [number,number,number],  target: [0, 0, 0]    as [number,number,number] }, // 0 Hero
  { pos: [0, 0.5, 8]  as [number,number,number],  target: [0, 0, 0]    as [number,number,number] }, // 1 AI Core
  { pos: [2, 1, 10]   as [number,number,number],  target: [0, 0.5, 0]  as [number,number,number] }, // 2 Skills
  { pos: [-2, 0, 13]  as [number,number,number],  target: [1.5, 0, 0]  as [number,number,number] }, // 3 Projects
  { pos: [3, 1, 11]   as [number,number,number],  target: [-1, 0, 0]   as [number,number,number] }, // 4 Research
  { pos: [0, 0, 7]    as [number,number,number],  target: [0, 0, 0]    as [number,number,number] }, // 5 Terminal
  { pos: [0, 0, 9]    as [number,number,number],  target: [0, 0, 0]    as [number,number,number] }, // 6 AI Chat
  { pos: [0, -1, 12]  as [number,number,number],  target: [0, 1, 0]    as [number,number,number] }, // 7 Contact
];

export default function CameraRig() {
  const activeSectionRef = useRef(0);
  const targetPos    = useRef(new THREE.Vector3(0, 0.5, 14));
  const targetLookAt = useRef(new THREE.Vector3(0, 0, 0));

  useEffect(() => {
    return useUniverse.subscribe(
      (s) => s.activeSection,
      (section) => {
        activeSectionRef.current = section;
        const kf = CAMERA_KEYFRAMES[section];
        targetPos.current.set(...kf.pos);
        targetLookAt.current.set(...kf.target);
      }
    );
  }, []);

  useFrame(({ camera }, delta) => {
    const lerpFactor = 1 - Math.pow(0.04, delta);
    camera.position.lerp(targetPos.current, lerpFactor);

    const currentTarget = new THREE.Vector3();
    currentTarget.copy(targetLookAt.current);
    camera.lookAt(currentTarget);
  });

  return null;
}
