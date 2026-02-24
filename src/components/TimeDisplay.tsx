'use client';

import { useState, useEffect, useRef } from 'react';

interface TimeDisplayProps {
  timeRef: React.MutableRefObject<number>;
  speedRef: React.MutableRefObject<number>;
}

export default function TimeDisplay({ timeRef, speedRef }: TimeDisplayProps) {
  const [display, setDisplay] = useState('Day 1, Year 1');
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const update = () => {
      // 1 simulation second ≈ 1 Earth day at 1x speed
      const totalDays = Math.floor(timeRef.current * 10);
      const years = Math.floor(totalDays / 365) + 1;
      const days = (totalDays % 365) + 1;
      setDisplay(`Day ${days}, Year ${years}`);
      rafRef.current = requestAnimationFrame(update);
    };
    rafRef.current = requestAnimationFrame(update);
    return () => cancelAnimationFrame(rafRef.current);
  }, [timeRef]);

  return (
    <div
      className="absolute bottom-6 right-6 px-3 py-2 rounded-xl"
      style={{
        background: 'rgba(5, 10, 30, 0.8)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      <p className="text-[10px] text-white/30 uppercase tracking-widest">Simulation</p>
      <p className="text-xs text-white/70 font-mono mt-0.5">{display}</p>
      <p className="text-[10px] text-white/25 mt-0.5">{speedRef.current.toFixed(1)}x speed</p>
    </div>
  );
}
