'use client';

import { useEffect, useCallback } from 'react';
import { PLANETS, DWARF_PLANETS } from '@/lib/planetData';

interface KeyboardControlsConfig {
  onSelectByIndex: (index: number) => void;
  onTogglePause: () => void;
  onToggleLabels: () => void;
  onToggleOrbits: () => void;
  onSpeedDelta: (delta: number) => void;
  onDeselect: () => void;
  onToggleShortcuts: () => void;
}

export function useKeyboardControls(config: KeyboardControlsConfig) {
  const handler = useCallback((e: KeyboardEvent) => {
    // Don't capture when typing in inputs
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

    switch (e.key) {
      case ' ':
        e.preventDefault();
        config.onTogglePause();
        break;
      case '0': config.onSelectByIndex(0); break; // Sun
      case '1': config.onSelectByIndex(1); break; // Mercury
      case '2': config.onSelectByIndex(2); break; // Venus
      case '3': config.onSelectByIndex(3); break; // Earth
      case '4': config.onSelectByIndex(4); break; // Mars
      case '5': config.onSelectByIndex(5); break; // Jupiter
      case '6': config.onSelectByIndex(6); break; // Saturn
      case '7': config.onSelectByIndex(7); break; // Uranus
      case '8': config.onSelectByIndex(8); break; // Neptune
      case '9': config.onSelectByIndex(9); break; // Pluto
      case 'Escape':
        config.onDeselect();
        break;
      case 'l': case 'L':
        config.onToggleLabels();
        break;
      case 'o': case 'O':
        config.onToggleOrbits();
        break;
      case 'ArrowUp': case '+': case '=':
        e.preventDefault();
        config.onSpeedDelta(0.5);
        break;
      case 'ArrowDown': case '-': case '_':
        e.preventDefault();
        config.onSpeedDelta(-0.5);
        break;
      case '?':
        config.onToggleShortcuts();
        break;
    }
  }, [config]);

  useEffect(() => {
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handler]);
}
