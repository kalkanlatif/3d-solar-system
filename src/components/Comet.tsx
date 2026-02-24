'use client';

import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CometData } from '@/lib/planetData';

interface CometProps {
  data: CometData;
  timeRef: React.MutableRefObject<number>;
  speedRef: React.MutableRefObject<number>;
}

const TAIL_SEGMENTS = 40;

export default function Comet({ data, timeRef, speedRef }: CometProps) {
  const groupRef = useRef<THREE.Group>(null!);

  const tailLine = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(TAIL_SEGMENTS * 3);
    const colors = new Float32Array(TAIL_SEGMENTS * 4);
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 4));
    const mat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return new THREE.Line(geo, mat);
  }, []);

  useEffect(() => {
    return () => {
      tailLine.geometry.dispose();
      (tailLine.material as THREE.Material).dispose();
    };
  }, [tailLine]);

  useFrame(() => {
    if (!groupRef.current) return;
    const t = timeRef.current * data.orbitSpeed * speedRef.current;
    const a = data.semiMajorAxis;
    const e = data.eccentricity;
    const r = a * (1 - e * e) / (1 + e * Math.cos(t));
    const x = r * Math.cos(t);
    const z = r * Math.sin(t);
    const y = Math.sin(data.inclination) * z * 0.3;

    groupRef.current.position.set(x, y, z);

    // Update tail - points away from sun
    const sunDir = new THREE.Vector3(x, y, z).normalize();
    const positions = tailLine.geometry.attributes.position as THREE.BufferAttribute;
    const colors = tailLine.geometry.attributes.color as THREE.BufferAttribute;

    for (let i = 0; i < TAIL_SEGMENTS; i++) {
      const frac = i / (TAIL_SEGMENTS - 1);
      const spread = Math.sin(frac * Math.PI) * 0.3;
      positions.setXYZ(
        i,
        x + sunDir.x * frac * data.tailLength + (Math.random() - 0.5) * spread,
        y + sunDir.y * frac * data.tailLength + (Math.random() - 0.5) * spread * 0.5,
        z + sunDir.z * frac * data.tailLength + (Math.random() - 0.5) * spread
      );
      const alpha = 1 - frac;
      colors.setXYZW(i, 0.6, 0.8, 1.0, alpha * 0.7);
    }
    positions.needsUpdate = true;
    colors.needsUpdate = true;
  });

  return (
    <>
      <group ref={groupRef}>
        <mesh>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshBasicMaterial color="#aaddff" />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.35, 16, 16]} />
          <meshBasicMaterial color="#88bbff" transparent opacity={0.15} depthWrite={false} />
        </mesh>
      </group>
      <primitive object={tailLine} />
    </>
  );
}
