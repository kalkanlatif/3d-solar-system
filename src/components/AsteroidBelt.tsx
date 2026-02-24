'use client';

import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const ASTEROID_COUNT = 800;
const BELT_INNER = 28;
const BELT_OUTER = 34;
const BELT_HEIGHT = 1.5;

interface AsteroidBeltProps {
  speedRef: React.MutableRefObject<number>;
}

export default function AsteroidBelt({ speedRef }: AsteroidBeltProps) {
  const groupRef = useRef<THREE.Group>(null!);

  const instancedMesh = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(0.08, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: '#888877',
      roughness: 1,
      metalness: 0.1,
    });
    const inst = new THREE.InstancedMesh(geo, mat, ASTEROID_COUNT);

    const dummy = new THREE.Object3D();
    for (let i = 0; i < ASTEROID_COUNT; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = BELT_INNER + Math.random() * (BELT_OUTER - BELT_INNER);
      const y = (Math.random() - 0.5) * BELT_HEIGHT;
      dummy.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      const s = 0.5 + Math.random() * 1.5;
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    return inst;
  }, []);

  useEffect(() => {
    return () => {
      instancedMesh.geometry.dispose();
      (instancedMesh.material as THREE.Material).dispose();
    };
  }, [instancedMesh]);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.002 * speedRef.current;
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={instancedMesh} />
    </group>
  );
}
