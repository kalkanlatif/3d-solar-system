'use client';

import { useRef, useMemo, useState, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Billboard, Line } from '@react-three/drei';
import * as THREE from 'three';
import { DwarfPlanetData, MOONS, MoonData } from '@/lib/planetData';
import { getOrCreateTexture } from '@/lib/textureGen';
import Moon from './Moon';

interface DwarfPlanetProps {
  data: DwarfPlanetData;
  timeRef: React.MutableRefObject<number>;
  speedRef: React.MutableRefObject<number>;
  showLabels: boolean;
  showOrbits: boolean;
  onSelect: (p: DwarfPlanetData | MoonData) => void;
  isSelected: boolean;
  selectedName: string | null;
}

export default function DwarfPlanet({
  data, timeRef, speedRef, showLabels, showOrbits, onSelect, isSelected, selectedName,
}: DwarfPlanetProps) {
  const groupRef = useRef<THREE.Group>(null!);
  const meshRef = useRef<THREE.Mesh>(null!);
  const [hovered, setHovered] = useState(false);

  const texture = useMemo(() => getOrCreateTexture(data.textureType, 64), [data.textureType]);

  const orbitPoints = useMemo(() => {
    const pts: [number, number, number][] = [];
    const segs = 64;
    for (let i = 0; i <= segs; i++) {
      const angle = (i / segs) * Math.PI * 2;
      pts.push([Math.cos(angle) * data.distance, 0, Math.sin(angle) * data.distance]);
    }
    return pts;
  }, [data.distance]);

  const moons = useMemo(() => MOONS.filter(m => m.parentPlanet === data.name), [data.name]);

  useFrame(() => {
    if (!groupRef.current || !meshRef.current) return;
    const t = timeRef.current;
    const speed = speedRef.current;
    const angle = t * data.orbitSpeed * speed;
    groupRef.current.position.x = Math.cos(angle) * data.distance;
    groupRef.current.position.z = Math.sin(angle) * data.distance;
    meshRef.current.rotation.y += data.rotationSpeed * speed * 0.016;
  });

  const handleClick = useCallback((e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    onSelect(data);
  }, [data, onSelect]);

  return (
    <>
      {showOrbits && (
        <Line
          points={orbitPoints}
          color={isSelected ? '#ffffff' : '#1a2540'}
          transparent
          opacity={isSelected ? 0.4 : 0.15}
          lineWidth={isSelected ? 1 : 0.5}
        />
      )}
      <group ref={groupRef}>
        <mesh
          ref={meshRef}
          onClick={handleClick}
          onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { setHovered(false); document.body.style.cursor = 'auto'; }}
        >
          <sphereGeometry args={[data.radius, 20, 20]} />
          <meshStandardMaterial
            map={texture}
            roughness={0.9}
            metalness={0}
            emissive={isSelected ? new THREE.Color(data.color) : new THREE.Color(0x000000)}
            emissiveIntensity={isSelected ? 0.15 : 0}
          />
        </mesh>
        {(hovered || isSelected) && (
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[data.radius * 1.3, data.radius * 1.5, 32]} />
            <meshBasicMaterial color={isSelected ? '#ffffff' : '#88bbff'} transparent opacity={isSelected ? 0.4 : 0.25} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        )}
        {showLabels && (
          <Billboard position={[0, data.radius * 2.5 + 0.3, 0]}>
            <Text fontSize={0.4} color={hovered || isSelected ? '#ffffff' : '#7799bb'} anchorX="center" anchorY="bottom" fillOpacity={hovered || isSelected ? 1 : 0.5}>
              {data.name}
            </Text>
          </Billboard>
        )}
        {moons.map(moon => (
          <Moon
            key={moon.name}
            data={moon}
            timeRef={timeRef}
            speedRef={speedRef}
            showLabels={showLabels}
            onSelect={onSelect}
            isSelected={selectedName === moon.name}
          />
        ))}
      </group>
    </>
  );
}
