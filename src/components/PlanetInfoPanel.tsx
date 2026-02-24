'use client';

import { useEffect, useState } from 'react';
import { PlanetData, DwarfPlanetData, MoonData, SUN_DATA } from '@/lib/planetData';

type Selectable = PlanetData | DwarfPlanetData | MoonData | 'sun' | null;

interface PlanetInfoPanelProps {
  planet: Selectable;
  onClose: () => void;
}

export default function PlanetInfoPanel({ planet, onClose }: PlanetInfoPanelProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(!!planet);
  }, [planet]);

  if (!planet) return null;

  const isSun = planet === 'sun';
  const obj = isSun ? null : planet;
  const name = isSun ? SUN_DATA.name : obj!.name;
  const description = isSun ? SUN_DATA.description : obj!.description;

  let rows: { label: string; value: string }[];

  if (isSun) {
    rows = [
      { label: 'Type', value: SUN_DATA.type },
      { label: 'Diameter', value: SUN_DATA.diameter },
      { label: 'Mass', value: SUN_DATA.mass },
      { label: 'Surface Temp', value: SUN_DATA.temperature },
      { label: 'Age', value: SUN_DATA.age },
    ];
  } else if (obj && 'parentPlanet' in obj) {
    // MoonData
    const moon = obj as MoonData;
    rows = [
      { label: 'Parent', value: moon.parentPlanet },
      { label: 'Diameter', value: moon.diameter },
      { label: 'Mass', value: moon.mass },
      { label: 'Temperature', value: moon.temperature },
    ];
  } else if (obj && 'dayLength' in obj) {
    // PlanetData (has dayLength, yearLength, moons)
    const p = obj as PlanetData;
    rows = [
      { label: 'Diameter', value: p.diameter },
      { label: 'Mass', value: p.mass },
      { label: 'Distance from Sun', value: p.distanceFromSun },
      { label: 'Day Length', value: p.dayLength },
      { label: 'Year Length', value: p.yearLength },
      { label: 'Avg Temperature', value: p.temperature },
      { label: 'Moons', value: String(p.moons) },
    ];
  } else if (obj) {
    // DwarfPlanetData
    const dp = obj as DwarfPlanetData;
    rows = [
      { label: 'Diameter', value: dp.diameter },
      { label: 'Mass', value: dp.mass },
      { label: 'Distance from Sun', value: dp.distanceFromSun },
      { label: 'Temperature', value: dp.temperature },
    ];
  } else {
    rows = [];
  }

  const planetColor = isSun ? '#FFD700' : obj!.color;

  return (
    <div
      className={`
        absolute bottom-6 left-6 w-72 rounded-2xl overflow-hidden
        transition-all duration-300 ease-out z-10
        ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}
      `}
      style={{
        background: 'rgba(5, 10, 30, 0.88)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255,255,255,0.12)',
        boxShadow: `0 0 40px ${planetColor}22, 0 8px 32px rgba(0,0,0,0.6)`,
      }}
    >
      <div
        className="px-5 py-4 flex items-center justify-between"
        style={{
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          background: `linear-gradient(135deg, ${planetColor}22 0%, transparent 100%)`,
        }}
      >
        <div>
          <div className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ background: planetColor, boxShadow: `0 0 8px ${planetColor}` }}
            />
            <h2 className="text-white font-bold text-lg tracking-wide">{name}</h2>
          </div>
          <p className="text-xs mt-1" style={{ color: 'rgba(200,220,255,0.65)' }}>
            {description}
          </p>
        </div>
        <button
          onClick={onClose}
          className="text-white/40 hover:text-white/80 transition-colors ml-3 shrink-0"
          aria-label="Close"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M12 4L4 12M4 4l8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <div className="px-5 py-4 space-y-2">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between items-baseline">
            <span className="text-xs font-medium" style={{ color: 'rgba(180,200,255,0.55)' }}>
              {row.label}
            </span>
            <span className="text-xs font-semibold text-white/85 text-right ml-4 max-w-[160px]">
              {row.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
