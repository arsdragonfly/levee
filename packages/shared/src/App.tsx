/**
 * Shared App component — the root of the converged UI.
 *
 * Uses LeveeQuote + useIsReact/useIsInk for surface-specific content.
 * No ReactQuote, no InkQuote — single reconciler, single quote.
 */
import React, { type LC, type LiveElement } from '@use-gpu/live';

import { LeveeQuote } from './LeveeQuote';
import { Counter } from './Counter';
import { useIsReact, useIsInk } from './reconciler';

/** Helper component to show surface-specific text */
const SurfaceLabel: LC = (): LiveElement => {
  const onReact = useIsReact();
  const onInk = useIsInk();
  return <span>{onReact ? 'on React' : onInk ? 'on Ink' : 'unknown'}</span>;
};

export const App: LC = (): LiveElement => {
  return (
    <LeveeQuote>
      <div>
        <h1>⛰️  Levee <SurfaceLabel /></h1>
        <p>One Live tree — two rendering surfaces.</p>
        <div><Counter /></div>
      </div>
    </LeveeQuote>
  );
};

App.displayName = 'App';
