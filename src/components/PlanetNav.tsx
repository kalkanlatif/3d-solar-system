'use client';

import { PLANETS, DWARF_PLANETS, PlanetData, DwarfPlanetData, MoonData } from '@/lib/planetData';

type Selectable = PlanetData | DwarfPlanetData | MoonData | 'sun' | null;

interface PlanetNavProps {
  selected: Selectable;
  onSelect: (target: Selectable) => void;
}

const PLANET_COLORS: Record<string, string> = {
  Sun: '#FFD700',
  Mercury: '#9B9B9B',
  Venus: '#E8C07E',
  Earth: '#4B8FCA',
  Mars: '#C1440E',
  Jupiter: '#C88B3A',
  Saturn: '#E4D19D',
  Uranus: '#9DD3D9',
  Neptune: '#3F54BA',
  Ceres: '#8A8A7A',
  Pluto: '#C2B59B',
  Eris: '#E0DDD5',
};

export default function PlanetNav({ selected, onSelect }: PlanetNavProps) {
  const selectedName = selected === 'sun' ? 'Sun'
    : (selected && 'name' in selected) ? selected.name : null;

  return (
    <div
      className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-3 rounded-2xl"
      style={{
        background: 'rgba(5, 10, 30, 0.82)',
        backdropFilter: 'blur(14px)',
        border: '1px solid rgba(255,255,255,0.1)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
      }}
    >
      <NavButton
        name="Sun"
        shortcut="0"
        color="#FFD700"
        selected={selectedName === 'Sun'}
        onClick={() => onSelect('sun')}
        size={16}
      />

      <div className="w-px h-5 bg-white/10 mx-1" />

      {PLANETS.map((p, i) => (
        <NavButton
          key={p.name}
          name={p.name}
          shortcut={String(i + 1)}
          color={PLANET_COLORS[p.name] || p.color}
          selected={selectedName === p.name}
          onClick={() => onSelect(p)}
          size={p.name === 'Jupiter' || p.name === 'Saturn' ? 12 : p.name === 'Earth' || p.name === 'Venus' ? 10 : 8}
        />
      ))}

      <div className="w-px h-5 bg-white/10 mx-1" />

      {DWARF_PLANETS.map((dp) => (
        <NavButton
          key={dp.name}
          name={dp.name}
          shortcut={dp.name === 'Pluto' ? '9' : undefined}
          color={PLANET_COLORS[dp.name] || dp.color}
          selected={selectedName === dp.name}
          onClick={() => onSelect(dp)}
          size={6}
        />
      ))}
    </div>
  );
}

function NavButton({
  name, color, selected, onClick, size, shortcut,
}: {
  name: string; color: string; selected: boolean; onClick: () => void; size: number; shortcut?: string;
}) {
  return (
    <button
      onClick={onClick}
      title={`${name}${shortcut ? ` (${shortcut})` : ''}`}
      className="flex flex-col items-center gap-1 group transition-all"
    >
      <div className="relative">
        <div
          className="rounded-full transition-all"
          style={{
            width: size,
            height: size,
            background: selected ? color : color + '99',
            boxShadow: selected ? `0 0 10px ${color}, 0 0 20px ${color}66` : `0 0 4px ${color}44`,
            transform: selected ? 'scale(1.4)' : 'scale(1)',
            border: selected ? `1px solid ${color}` : '1px solid transparent',
            transition: 'all 0.2s ease',
          }}
        />
        {shortcut && (
          <span className="absolute -top-2.5 -right-2 text-[7px] text-white/25 font-mono">{shortcut}</span>
        )}
      </div>
      <span
        className="text-[9px] font-medium transition-all"
        style={{
          color: selected ? '#ffffff' : 'rgba(255,255,255,0.35)',
          opacity: selected ? 1 : 0.7,
        }}
      >
        {name}
      </span>
    </button>
  );
}
