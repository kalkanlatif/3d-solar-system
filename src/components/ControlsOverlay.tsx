'use client';

interface ControlsOverlayProps {
  speed: number;
  onSpeedChange: (v: number) => void;
  showLabels: boolean;
  onToggleLabels: () => void;
  showOrbits: boolean;
  onToggleOrbits: () => void;
  isPaused: boolean;
  onTogglePause: () => void;
}

export default function ControlsOverlay({
  speed, onSpeedChange, showLabels, onToggleLabels,
  showOrbits, onToggleOrbits, isPaused, onTogglePause,
}: ControlsOverlayProps) {
  return (
    <div className="absolute top-5 right-5 flex flex-col gap-3 pointer-events-auto">
      <div
        className="rounded-xl px-4 py-3 w-52"
        style={{
          background: 'rgba(5, 10, 30, 0.85)',
          backdropFilter: 'blur(14px)',
          border: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-white/60 uppercase tracking-widest">Speed</span>
          <span className="text-xs font-bold text-white">{speed.toFixed(1)}x</span>
        </div>
        <input
          type="range"
          min={0}
          max={10}
          step={0.1}
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          className="w-full accent-blue-400 cursor-pointer"
          style={{ height: 4 }}
        />
        <div className="flex justify-between mt-1">
          <span className="text-[10px] text-white/30">0x</span>
          <span className="text-[10px] text-white/30">10x</span>
        </div>
      </div>

      <div
        className="rounded-xl px-3 py-3 flex flex-col gap-2"
        style={{
          background: 'rgba(5, 10, 30, 0.85)',
          backdropFilter: 'blur(14px)',
          border: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        <ToggleButton active={!isPaused} onClick={onTogglePause} label={isPaused ? 'Resume' : 'Pause'} hint="Space" />
        <ToggleButton active={showLabels} onClick={onToggleLabels} label="Labels" hint="L" />
        <ToggleButton active={showOrbits} onClick={onToggleOrbits} label="Orbits" hint="O" />
      </div>

      <div
        className="rounded-xl px-3 py-2"
        style={{
          background: 'rgba(5, 10, 30, 0.7)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255,255,255,0.07)',
        }}
      >
        <p className="text-[10px] text-white/35 leading-4">
          Drag to orbit | Scroll to zoom<br />
          Right-drag to pan | Click for info<br />
          0-9 select bodies | ? shortcuts
        </p>
      </div>
    </div>
  );
}

function ToggleButton({
  active, onClick, label, hint,
}: {
  active: boolean; onClick: () => void; label: string; hint: string;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
      style={{
        background: active ? 'rgba(96, 165, 250, 0.18)' : 'transparent',
        color: active ? '#93c5fd' : 'rgba(255,255,255,0.4)',
        border: `1px solid ${active ? 'rgba(96,165,250,0.35)' : 'rgba(255,255,255,0.07)'}`,
      }}
    >
      <span>{label}</span>
      <kbd className="text-[9px] font-mono ml-2 opacity-40">{hint}</kbd>
    </button>
  );
}
