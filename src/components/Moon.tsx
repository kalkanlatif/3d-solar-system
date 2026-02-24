'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { MoonData } from '@/lib/planetData';
import { getOrCreateTexture } from '@/lib/textureGen';

interface MoonProps {
  data: MoonData;
  timeRef: React.MutableRefObject<number>;
  speedRef: React.MutableRefObject<number>;
  showLabels: boolean;
  onSelect: (moon: MoonData) => void;
  isSelected: boolean;
}

export default function Moon({ data, timeRef, speedRef, showLabels, onSelect, isSelected }: MoonProps) {
  const groupRef = useRef<THREE.Group>(null!);
  const meshRef = useRef<THREE.Mesh>(null!);

  const texture = useMemo(() => getOrCreateTexture(data.textureType, 64), [data.textureType]);

  useFrame(() => {
    if (!groupRef.current) return;
    const t = timeRef.current;
    const speed = speedRef.current;
    const angle = t * data.orbitSpeed * speed;
    groupRef.current.position.x = Math.cos(angle) * data.distance;
    groupRef.current.position.z = Math.sin(angle) * data.distance;
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.005 * speed;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh
        ref={meshRef}
        onClick={(e) => { e.stopPropagation(); onSelect(data); }}
        onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        <sphereGeometry args={[data.radius, 16, 16]} />
        <meshStandardMaterial
          map={texture}
          roughness={0.9}
          metalness={0}
          emissive={isSelected ? new THREE.Color(data.color) : new THREE.Color(0x000000)}
          emissiveIntensity={isSelected ? 0.2 : 0}
        />
      </mesh>
      {isSelected && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[data.radius * 1.3, data.radius * 1.5, 32]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.4} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}
      {showLabels && (
        <Billboard position={[0, data.radius * 2.5 + 0.15, 0]}>
          <Text fontSize={0.25} color={isSelected ? '#ffffff' : '#8899bb'} anchorX="center" anchorY="bottom" fillOpacity={isSelected ? 1 : 0.6}>
            {data.name}
          </Text>
        </Billboard>
      )}
    </group>
  );
}
