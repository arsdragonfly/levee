/**
 * Shared counter component — runs identically on web and TUI.
 *
 * Uses Live hooks for state, and string tags (<div>, <span>) for UI.
 * NativeElementHandlerContext (provided by ReactRoot or InkRoot)
 * decides whether these become DOM elements or Ink Box/Text.
 */
import React, { type LC, type LiveElement } from '@use-gpu/live';
import { useState, useResource } from '@use-gpu/live';

export const Counter: LC = (): LiveElement => {
  const [count, setCount] = useState(0);

  // Tick every second — demonstrates Live reactive state
  useResource((dispose) => {
    const id = setInterval(() => setCount((c: number) => c + 1), 1000);
    dispose(() => clearInterval(id));
  }, []);

  return (
    <div>
      <span>⏱ Ticks: {String(count)}</span>
    </div>
  );
};

Counter.displayName = 'Counter';
