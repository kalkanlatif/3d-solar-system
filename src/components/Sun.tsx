'use client';

import { useRef, useMemo, useEffect, forwardRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard, Text } from '@react-three/drei';
import * as THREE from 'three';
import { getOrCreateTexture } from '@/lib/textureGen';
import { SUN_DATA } from '@/lib/planetData';

interface SunProps {
  showLabels: boolean;
  onSelect: () => void;
  isSelected: boolean;
}

const Sun = forwardRef<THREE.Mesh, SunProps>(({ showLabels, onSelect, isSelected }, ref) => {
  const meshRef = useRef<THREE.Mesh>(null!);
  const coronaRef = useRef<THREE.Mesh>(null!);
  const elapsedRef = useRef(0);
  const texture = useMemo(() => getOrCreateTexture('sun', 256), []);

  // Sync forwarded ref with internal ref
  useEffect(() => {
    if (ref && typeof ref === 'object' && meshRef.current) {
      (ref as React.MutableRefObject<THREE.Mesh>).current = meshRef.current;
    }
  });

  useFrame((_, delta) => {
    elapsedRef.current += delta;
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.002;
      // Pulsing emissive intensity
      const mat = meshRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 2.5 + Math.sin(elapsedRef.current * 0.8) * 0.3;
    }
    if (coronaRef.current) {
      const pulse = 1 + Math.sin(elapsedRef.current * 1.2) * 0.02;
      coronaRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group>
      {/* Outer corona — wide diffuse glow */}
      <mesh ref={coronaRef}>
        <sphereGeometry args={[SUN_DATA.radius * 1.45, 32, 32]} />
        <meshBasicMaterial
          color="#FF7700"
          transparent
          opacity={0.07}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Mid glow */}
      <mesh>
        <sphereGeometry args={[SUN_DATA.radius * 1.2, 32, 32]} />
        <meshBasicMaterial
          color="#FFBB00"
          transparent
          opacity={0.13}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Inner glow */}
      <mesh>
        <sphereGeometry args={[SUN_DATA.radius * 1.06, 32, 32]} />
        <meshBasicMaterial
          color="#FFF0A0"
          transparent
          opacity={0.18}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Sun surface */}
      <mesh
        ref={meshRef}
        onClick={(e) => { e.stopPropagation(); onSelect(); }}
        onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        <sphereGeometry args={[SUN_DATA.radius, 32, 32]} />
        <meshStandardMaterial
          map={texture}
          emissive={new THREE.Color('#FF8C00')}
          emissiveIntensity={2.5}
          emissiveMap={texture}
          roughness={1}
          metalness={0}
        />
      </mesh>

      {/* Selected ring */}
      {isSelected && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[SUN_DATA.radius * 1.4, SUN_DATA.radius * 1.55, 64]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.35} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}

      {showLabels && (
        <Billboard position={[0, SUN_DATA.radius * 1.5 + 0.5, 0]}>
          <Text fontSize={0.8} color={isSelected ? '#ffffff' : '#FFD700'} anchorX="center" anchorY="bottom">
            {SUN_DATA.name}
          </Text>
        </Billboard>
      )}
    </group>
  );
});

Sun.displayName = 'Sun';
export default Sun;
