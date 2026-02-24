'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';

const SolarSystem = dynamic(() => import('@/components/SolarSystem'), {
  ssr: false,
});

function LoadingScreen() {
  return (
    <div className="w-screen h-screen bg-black flex flex-col items-center justify-center gap-6">
      <div className="relative">
        <div
          className="w-16 h-16 rounded-full"
          style={{
            background: 'radial-gradient(circle, #FFD700 30%, #FF8C00 70%, transparent 100%)',
            boxShadow: '0 0 40px #FF8C0066, 0 0 80px #FFD70033',
            animation: 'pulse 2s ease-in-out infinite',
          }}
        />
      </div>
      <div className="flex flex-col items-center gap-3">
        <p className="text-white/50 text-sm tracking-[0.3em] uppercase font-medium">
          Solar System
        </p>
        <div className="w-48 h-0.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
          <div
            className="h-full rounded-full"
            style={{
              background: 'linear-gradient(90deg, #FFD700, #4B8FCA)',
              animation: 'loadbar 1.5s ease-in-out infinite',
            }}
          />
        </div>
        <p className="text-white/30 text-xs mt-1">Generating textures...</p>
      </div>
      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 0.8; }
          50% { transform: scale(1.1); opacity: 1; }
        }
        @keyframes loadbar {
          0% { width: 0%; margin-left: 0%; }
          50% { width: 60%; margin-left: 20%; }
          100% { width: 0%; margin-left: 100%; }
        }
      `}</style>
    </div>
  );
}

export default function Home() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Pre-generate all textures before mounting the 3D scene
    // This runs on the CPU/canvas 2D, NOT on the GPU, so it won't crash WebGL
    import('@/lib/textureGen').then(({ preGenerateAllTextures }) => {
      preGenerateAllTextures();
      // Give the browser a frame to breathe before mounting the heavy Canvas
      requestAnimationFrame(() => {
        setReady(true);
      });
    });
  }, []);

  return (
    <main className="w-screen h-screen overflow-hidden bg-black">
      {ready ? <SolarSystem /> : <LoadingScreen />}
    </main>
  );
}
