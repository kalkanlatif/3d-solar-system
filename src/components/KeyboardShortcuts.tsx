'use client';

interface KeyboardShortcutsProps {
  visible: boolean;
  onClose: () => void;
}

const shortcuts = [
  { key: '0', action: 'Sun' },
  { key: '1-8', action: 'Planets (Mercury-Neptune)' },
  { key: '9', action: 'Pluto' },
  { key: 'Space', action: 'Pause / Resume' },
  { key: 'L', action: 'Toggle Labels' },
  { key: 'O', action: 'Toggle Orbits' },
  { key: 'Arrow Up / +', action: 'Increase Speed' },
  { key: 'Arrow Down / -', action: 'Decrease Speed' },
  { key: 'Esc', action: 'Free Camera' },
  { key: '?', action: 'Toggle Shortcuts' },
];

export default function KeyboardShortcuts({ visible, onClose }: KeyboardShortcutsProps) {
  if (!visible) return null;

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center"
      onClick={onClose}
    >
      <div
        className="rounded-2xl px-6 py-5 max-w-xs w-full"
        style={{
          background: 'rgba(5, 10, 30, 0.92)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.12)',
          boxShadow: '0 16px 64px rgba(0,0,0,0.6)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-white font-bold text-sm tracking-wider mb-4 uppercase">Keyboard Shortcuts</h3>
        <div className="space-y-2">
          {shortcuts.map(s => (
            <div key={s.key} className="flex justify-between items-center">
              <kbd
                className="text-[10px] font-mono px-2 py-0.5 rounded"
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  color: 'rgba(150,180,255,0.9)',
                }}
              >
                {s.key}
              </kbd>
              <span className="text-xs text-white/50 ml-3">{s.action}</span>
            </div>
          ))}
        </div>
        <p className="text-[10px] text-white/25 mt-4 text-center">Press ? to close</p>
      </div>
    </div>
  );
}
