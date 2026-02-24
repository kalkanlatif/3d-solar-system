'use client';

import { useRef, useMemo, useState, useCallback, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Billboard, Line, Html } from '@react-three/drei';
import * as THREE from 'three';
import { PlanetData, MOONS, MoonData } from '@/lib/planetData';
import { getOrCreateTexture, getOrCreateNormalMap, getOrCreateRingTexture } from '@/lib/textureGen';
import Moon from './Moon';

interface PlanetProps {
  data: PlanetData;
  timeRef: React.MutableRefObject<number>;
  speedRef: React.MutableRefObject<number>;
  showLabels: boolean;
  showOrbits: boolean;
  onSelect: (planet: PlanetData | MoonData) => void;
  isSelected: boolean;
  selectedName: string | null;
  initialAngle: number;
}

export default function Planet({
  data, timeRef, speedRef, showLabels, showOrbits,
  onSelect, isSelected, selectedName, initialAngle,
}: PlanetProps) {
  const groupRef = useRef<THREE.Group>(null!);
  const meshRef = useRef<THREE.Mesh>(null!);
  const [hovered, setHovered] = useState(false);

  // Use pre-cached textures - no GPU uploads during mount
  const texture = useMemo(() => getOrCreateTexture(data.textureType, 256), [data.textureType]);
  const normalMap = useMemo(() => getOrCreateNormalMap(data.textureType, 256), [data.textureType]);
  const ringTexture = useMemo(
    () => data.hasRings ? getOrCreateRingTexture(data.ringColor || '#aaaaaa', '#ffffff') : null,
    [data.hasRings, data.ringColor]
  );

  const orbitPoints = useMemo(() => {
    const points: [number, number, number][] = [];
    const segments = 64;
    for (let i = 0; i <= segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      points.push([Math.cos(angle) * data.distance, 0, Math.sin(angle) * data.distance]);
    }
    return points;
  }, [data.distance]);

  const moons = useMemo(() => MOONS.filter(m => m.parentPlanet === data.name), [data.name]);

  useFrame(() => {
    if (!groupRef.current || !meshRef.current) return;
    const t = timeRef.current;
    const speed = speedRef.current;
    const orbitAngle = initialAngle + t * data.orbitSpeed * speed;
    groupRef.current.position.x = Math.cos(orbitAngle) * data.distance;
    groupRef.current.position.z = Math.sin(orbitAngle) * data.distance;
    meshRef.current.rotation.y += data.rotationSpeed * speed * 0.016;
  });

  const handleClick = useCallback((e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    onSelect(data);
  }, [data, onSelect]);

  const ringGeometry = useMemo(() => {
    if (!data.hasRings) return null;
    const inner = data.radius * (data.ringInner || 1.5);
    const outer = data.radius * (data.ringOuter || 2.5);
    return new THREE.RingGeometry(inner, outer, 64);
  }, [data]);

  useEffect(() => {
    return () => {
      if (ringGeometry) ringGeometry.dispose();
    };
  }, [ringGeometry]);

  return (
    <>
      {showOrbits && (
        <Line
          points={orbitPoints}
          color={isSelected ? '#ffffff' : '#2a4060'}
          transparent
          opacity={isSelected ? 0.5 : 0.3}
          lineWidth={isSelected ? 1.5 : 0.8}
        />
      )}

      <group ref={groupRef}>
        {/* Simple atmosphere glow (no custom shader) */}
        {data.atmosphereColor && (
          <mesh>
            <sphereGeometry args={[data.radius * 1.12, 24, 24]} />
            <meshBasicMaterial
              color={data.atmosphereColor}
              transparent
              opacity={data.atmosphereOpacity || 0.1}
              side={THREE.BackSide}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* Planet mesh */}
        <mesh
          ref={meshRef}
          rotation={[0, 0, data.tilt]}
          onClick={handleClick}
          onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { setHovered(false); document.body.style.cursor = 'auto'; }}
        >
          <sphereGeometry args={[data.radius, 32, 32]} />
          <meshStandardMaterial
            map={texture}
            normalMap={normalMap}
            normalScale={new THREE.Vector2(1.2, 1.2)}
            roughness={data.roughness}
            metalness={data.metalness}
            emissive={isSelected ? new THREE.Color(data.color) : new THREE.Color(0x000000)}
            emissiveIntensity={isSelected ? 0.15 : 0}
          />
        </mesh>

        {/* Hover tooltip */}
        {hovered && !isSelected && (
          <Html position={[0, data.radius * 2.2, 0]} center distanceFactor={25} style={{ pointerEvents: 'none' }}>
            <div style={{
              background: 'rgba(5,10,30,0.85)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '8px',
              padding: '6px 10px',
              whiteSpace: 'nowrap',
              color: 'white',
              fontSize: '11px',
            }}>
              <strong>{data.name}</strong>
              <br />
              <span style={{ color: 'rgba(255,255,255,0.5)' }}>{data.diameter} | {data.moons} moons</span>
            </div>
          </Html>
        )}

        {/* Hover / selected glow ring */}
        {(hovered || isSelected) && (
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[data.radius * 1.2, data.radius * 1.35, 32]} />
            <meshBasicMaterial
              color={isSelected ? '#ffffff' : '#88bbff'}
              transparent
              opacity={isSelected ? 0.4 : 0.25}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* Rings (Saturn, Uranus) */}
        {data.hasRings && ringGeometry && ringTexture && (
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <primitive object={ringGeometry} />
            <meshStandardMaterial
              map={ringTexture}
              side={THREE.DoubleSide}
              transparent
              opacity={data.ringOpacity || 0.6}
              depthWrite={false}
              roughness={0.8}
              metalness={0}
            />
          </mesh>
        )}

        {/* Label */}
        {showLabels && (
          <Billboard position={[0, data.radius * 1.8 + 0.5, 0]}>
            <Text
              fontSize={0.6}
              color={hovered || isSelected ? '#ffffff' : '#aaccff'}
              anchorX="center"
              anchorY="bottom"
              fillOpacity={hovered || isSelected ? 1 : 0.7}
            >
              {data.name}
            </Text>
          </Billboard>
        )}

        {/* Moons */}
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
