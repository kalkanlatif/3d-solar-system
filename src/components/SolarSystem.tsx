'use client';

import { useRef, useState, useCallback, useEffect, useMemo, Component, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { PLANETS, DWARF_PLANETS, COMETS, PlanetData, DwarfPlanetData, MoonData } from '@/lib/planetData';
import Planet from './Planet';
import Sun from './Sun';
import Starfield from './Starfield';
import AsteroidBelt from './AsteroidBelt';
import DwarfPlanet from './DwarfPlanet';
import Comet from './Comet';
import PlanetInfoPanel from './PlanetInfoPanel';
import ControlsOverlay from './ControlsOverlay';
import PlanetNav from './PlanetNav';
import TimeDisplay from './TimeDisplay';
import KeyboardShortcuts from './KeyboardShortcuts';
import { useKeyboardControls } from '@/hooks/useKeyboardControls';

/* ── Error Boundary ─────────────────────────────────────── */
class SceneErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/* ── Types ──────────────────────────────────────────────── */
type Selectable = PlanetData | DwarfPlanetData | MoonData | 'sun' | null;

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - x, 3);
}

/* ── Camera Controller ──────────────────────────────────── */
function CameraController({
  target,
  timeRef,
}: {
  target: Selectable;
  timeRef: React.MutableRefObject<number>;
}) {
  const { camera } = useThree();
  const targetPosRef = useRef(new THREE.Vector3(0, 30, 80));
  const lookAtRef = useRef(new THREE.Vector3(0, 0, 0));
  const progressRef = useRef(0);

  useEffect(() => {
    progressRef.current = 0;
  }, [target]);

  useFrame((_, delta) => {
    progressRef.current = Math.min(1, progressRef.current + delta * 1.5);
    const ease = easeOutCubic(progressRef.current);
    const lerpFactor = 0.02 + ease * 0.06;

    const desiredPos = new THREE.Vector3();
    const desiredLookAt = new THREE.Vector3();

    if (!target) {
      desiredPos.set(0, 30, 80);
      desiredLookAt.set(0, 0, 0);
    } else if (target === 'sun') {
      desiredPos.set(0, 8, 16);
      desiredLookAt.set(0, 0, 0);
    } else if ('orbitSpeed' in target && 'distance' in target) {
      const obj = target as PlanetData | DwarfPlanetData;
      const angle = timeRef.current * obj.orbitSpeed;
      const px = Math.cos(angle) * obj.distance;
      const pz = Math.sin(angle) * obj.distance;
      desiredLookAt.set(px, 0, pz);
      const offset = obj.radius * 5 + 5;
      desiredPos.set(px + offset, obj.radius * 2 + 2, pz + offset);
    }

    targetPosRef.current.lerp(desiredPos, lerpFactor);
    lookAtRef.current.lerp(desiredLookAt, lerpFactor);

    camera.position.copy(targetPosRef.current);
    camera.lookAt(lookAtRef.current);
  });

  return null;
}

/* ── Scene Content with progressive loading via useEffect ── */
function SceneContent({
  timeRef,
  speedRef,
  showLabels,
  showOrbits,
  selectedPlanet,
  setSelectedPlanet,
  sunRef,
}: {
  timeRef: React.MutableRefObject<number>;
  speedRef: React.MutableRefObject<number>;
  showLabels: boolean;
  showOrbits: boolean;
  selectedPlanet: Selectable;
  setSelectedPlanet: (p: Selectable) => void;
  sunRef: React.MutableRefObject<THREE.Mesh | null>;
}) {
  // Progressive loading: mount groups of objects over multiple frames
  // to avoid GPU overload. Uses setTimeout (not useFrame+setState).
  const [loadStage, setLoadStage] = useState(0);

  useEffect(() => {
    // Stage 0: lights + sun (already rendered)
    // Stage 1: inner planets (Mercury-Mars) after 100ms
    // Stage 2: outer planets (Jupiter-Neptune) after 200ms
    // Stage 3: extras (asteroid belt, dwarf planets, comets, starfield) after 400ms
    const timers = [
      setTimeout(() => setLoadStage(1), 100),
      setTimeout(() => setLoadStage(2), 250),
      setTimeout(() => setLoadStage(3), 500),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  useFrame((_, delta) => {
    timeRef.current += delta;
  });

  const handleBackground = useCallback(() => {
    setSelectedPlanet(null);
  }, [setSelectedPlanet]);

  const initialAngles = useMemo(() => PLANETS.map((_, i) => (i / PLANETS.length) * Math.PI * 2), []);

  const selectedName = selectedPlanet && selectedPlanet !== 'sun' && 'name' in selectedPlanet
    ? selectedPlanet.name : null;

  const innerPlanets = PLANETS.slice(0, 4); // Mercury, Venus, Earth, Mars
  const outerPlanets = PLANETS.slice(4);     // Jupiter, Saturn, Uranus, Neptune

  return (
    <>
      {/* Always-on lights & background click target */}
      <ambientLight intensity={0.15} />
      <pointLight position={[0, 0, 0]} intensity={300} color="#FFF4D0" distance={600} decay={1.5} />
      <pointLight position={[0, 40, 0]} intensity={5} color="#4466ff" distance={200} decay={2} />
      <mesh onClick={handleBackground} visible={false}>
        <sphereGeometry args={[900, 8, 8]} />
        <meshBasicMaterial side={THREE.BackSide} />
      </mesh>

      {/* Stage 0: Sun (always mounted first) */}
      <Sun
        ref={sunRef}
        showLabels={showLabels}
        onSelect={() => setSelectedPlanet('sun')}
        isSelected={selectedPlanet === 'sun'}
      />

      {/* Stage 1: Inner planets */}
      {loadStage >= 1 && innerPlanets.map((planet, i) => (
        <Planet
          key={planet.name}
          data={planet}
          timeRef={timeRef}
          speedRef={speedRef}
          showLabels={showLabels}
          showOrbits={showOrbits}
          onSelect={setSelectedPlanet}
          isSelected={selectedName === planet.name}
          selectedName={selectedName}
          initialAngle={initialAngles[i]}
        />
      ))}

      {/* Stage 2: Outer planets */}
      {loadStage >= 2 && outerPlanets.map((planet, i) => (
        <Planet
          key={planet.name}
          data={planet}
          timeRef={timeRef}
          speedRef={speedRef}
          showLabels={showLabels}
          showOrbits={showOrbits}
          onSelect={setSelectedPlanet}
          isSelected={selectedName === planet.name}
          selectedName={selectedName}
          initialAngle={initialAngles[i + 4]}
        />
      ))}

      {/* Stage 3: Everything else */}
      {loadStage >= 3 && (
        <>
          <Starfield />
          <AsteroidBelt speedRef={speedRef} />

          {DWARF_PLANETS.map((dp) => (
            <DwarfPlanet
              key={dp.name}
              data={dp}
              timeRef={timeRef}
              speedRef={speedRef}
              showLabels={showLabels}
              showOrbits={showOrbits}
              onSelect={setSelectedPlanet}
              isSelected={selectedName === dp.name}
              selectedName={selectedName}
            />
          ))}

          {COMETS.map((comet) => (
            <Comet key={comet.name} data={comet} timeRef={timeRef} speedRef={speedRef} />
          ))}
        </>
      )}
    </>
  );
}

/* ── Main Component ─────────────────────────────────────── */
export default function SolarSystem() {
  const timeRef = useRef(0);
  const speedRef = useRef(1);
  const sunRef = useRef<THREE.Mesh | null>(null);

  const [speed, setSpeed] = useState(1);
  const [showLabels, setShowLabels] = useState(true);
  const [showOrbits, setShowOrbits] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedPlanet, setSelectedPlanet] = useState<Selectable>(null);
  const [isCameraFollowing, setIsCameraFollowing] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  const handleSpeedChange = useCallback((v: number) => {
    setSpeed(v);
    speedRef.current = v;
  }, []);

  const handleTogglePause = useCallback(() => {
    setIsPaused((prev) => {
      const next = !prev;
      speedRef.current = next ? 0 : speed;
      return next;
    });
  }, [speed]);

  const handleSelectPlanet = useCallback((p: Selectable) => {
    setSelectedPlanet(p);
    setIsCameraFollowing(p !== null);
  }, []);

  const handleCloseInfo = useCallback(() => {
    setSelectedPlanet(null);
    setIsCameraFollowing(false);
  }, []);

  const handleSpeedDelta = useCallback((delta: number) => {
    setSpeed(prev => {
      const next = Math.max(0, Math.min(10, prev + delta));
      speedRef.current = isPaused ? 0 : next;
      return next;
    });
  }, [isPaused]);

  const handleSelectByIndex = useCallback((index: number) => {
    if (index === 0) handleSelectPlanet('sun');
    else if (index >= 1 && index <= 8) handleSelectPlanet(PLANETS[index - 1]);
    else if (index === 9 && DWARF_PLANETS.length > 1) handleSelectPlanet(DWARF_PLANETS[1]);
  }, [handleSelectPlanet]);

  useKeyboardControls({
    onSelectByIndex: handleSelectByIndex,
    onTogglePause: handleTogglePause,
    onToggleLabels: useCallback(() => setShowLabels(v => !v), []),
    onToggleOrbits: useCallback(() => setShowOrbits(v => !v), []),
    onSpeedDelta: handleSpeedDelta,
    onDeselect: handleCloseInfo,
    onToggleShortcuts: useCallback(() => setShowShortcuts(v => !v), []),
  });

  if (contextLost) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-black text-white gap-4">
        <p className="text-white/50 text-sm">WebGL context was lost</p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 rounded-lg text-xs"
          style={{ background: 'rgba(96,165,250,0.2)', border: '1px solid rgba(96,165,250,0.4)', color: '#93c5fd' }}
        >
          Reload Page
        </button>
      </div>
    );
  }

  const fallback = (
    <div className="w-full h-full flex flex-col items-center justify-center bg-black text-white gap-4">
      <p className="text-white/50 text-sm">Something went wrong</p>
      <button
        onClick={() => window.location.reload()}
        className="px-4 py-2 rounded-lg text-xs"
        style={{ background: 'rgba(96,165,250,0.2)', border: '1px solid rgba(96,165,250,0.4)', color: '#93c5fd' }}
      >
        Reload Page
      </button>
    </div>
  );

  return (
    <SceneErrorBoundary fallback={fallback}>
      <div className="w-full h-full relative bg-black">
        <Canvas
          camera={{ position: [0, 30, 80], fov: 60, near: 0.1, far: 2000 }}
          shadows={false}
          dpr={1}
          gl={{
            antialias: false,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.2,
            powerPreference: 'high-performance',
          }}
          style={{ background: '#000005' }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              setContextLost(true);
            }, false);
          }}
        >
          <SceneContent
            timeRef={timeRef}
            speedRef={speedRef}
            showLabels={showLabels}
            showOrbits={showOrbits}
            selectedPlanet={selectedPlanet}
            setSelectedPlanet={handleSelectPlanet}
            sunRef={sunRef}
          />

          {isCameraFollowing ? (
            <CameraController target={selectedPlanet} timeRef={timeRef} />
          ) : (
            <OrbitControls
              enablePan
              enableZoom
              enableRotate
              minDistance={5}
              maxDistance={500}
              zoomSpeed={1.2}
              rotateSpeed={0.6}
              dampingFactor={0.08}
              enableDamping
            />
          )}
        </Canvas>

        <ControlsOverlay
          speed={speed}
          onSpeedChange={handleSpeedChange}
          showLabels={showLabels}
          onToggleLabels={() => setShowLabels((v) => !v)}
          showOrbits={showOrbits}
          onToggleOrbits={() => setShowOrbits((v) => !v)}
          isPaused={isPaused}
          onTogglePause={handleTogglePause}
        />

        <PlanetInfoPanel planet={selectedPlanet} onClose={handleCloseInfo} />

        <TimeDisplay timeRef={timeRef} speedRef={speedRef} />

        {isCameraFollowing && (
          <button
            onClick={() => setIsCameraFollowing(false)}
            className="absolute top-5 left-5 text-xs font-medium px-3 py-2 rounded-xl transition-all"
            style={{
              background: 'rgba(5, 10, 30, 0.85)',
              backdropFilter: 'blur(14px)',
              border: '1px solid rgba(255,255,255,0.12)',
              color: 'rgba(255,255,255,0.7)',
            }}
          >
            ← Free Camera
          </button>
        )}

        <PlanetNav selected={selectedPlanet} onSelect={handleSelectPlanet} />

        <KeyboardShortcuts visible={showShortcuts} onClose={() => setShowShortcuts(false)} />

        <div
          className="absolute top-5 left-5 pointer-events-none"
          style={{ opacity: isCameraFollowing ? 0 : 1, transition: 'opacity 0.3s' }}
        >
          <h1 className="text-white font-bold text-xl tracking-wider" style={{ textShadow: '0 0 20px rgba(100,150,255,0.5)' }}>
            SOLAR SYSTEM
          </h1>
          <p className="text-white/30 text-xs mt-0.5 tracking-widest">INTERACTIVE 3D</p>
          <p className="text-white/20 text-[10px] mt-1">Press ? for shortcuts</p>
        </div>
      </div>
    </SceneErrorBoundary>
  );
}
