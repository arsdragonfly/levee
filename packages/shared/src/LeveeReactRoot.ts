/**
 * LeveeReactRoot — thin wrapper around upstream ReactRoot that
 * adds LeveeSurfaceContext = 'react' so useIsReact()/useIsInk() work.
 */
import type { LC, LiveElement } from '@use-gpu/live';
import { provide } from '@use-gpu/live';
import { ReactRoot, type ReactRootProps } from '@use-gpu/react';
import React from 'react';

import { LeveeSurfaceContext } from './reconciler';

export type LeveeReactRootProps = ReactRootProps;

export const LeveeReactRoot: LC<LeveeReactRootProps> = (props: LeveeReactRootProps): LiveElement => {
  return provide(LeveeSurfaceContext, 'react' as const,
    React.createElement(ReactRoot, props),
  );
};

LeveeReactRoot.displayName = 'LeveeReactRoot';
