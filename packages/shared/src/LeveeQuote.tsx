/**
 * LeveeQuote — quote scope for Levee components.
 *
 * Quotes children to the active reconciler (read from ReactReconcilerContext).
 * Works identically on web and TUI — the root determines which reconciler
 * is active. Surface-specific branching is done via useIsReact() / useIsInk().
 */
import type { LC, PropsWithChildren, LiveElement } from '@use-gpu/live';
import { useFiber, useMemo, useContext, yeet, quoteTo, mapReduce } from '@use-gpu/live';
import { ReactReconcilerContext } from '@use-gpu/react';
import React from 'react';

type LeveeBuilder = (() => React.ReactNode) | React.ReactNode;

const invokeBuilder = (b: LeveeBuilder): React.ReactNode =>
  typeof b === 'function' ? b() : b;

const manifestBuilder = (el: LeveeBuilder): LeveeBuilder =>
  () => [invokeBuilder(el)];

const reduceBuilders = (a: LeveeBuilder, b: LeveeBuilder): LeveeBuilder => {
  if (a == null) return b;
  if (b == null) return a;
  return () => [...(invokeBuilder(a) as React.ReactNode[]), ...(invokeBuilder(b) as React.ReactNode[])];
};

const emptyBuilder: LeveeBuilder = () => [];

export type LeveeQuoteProps = PropsWithChildren<unknown>;

export const LeveeQuote: LC<LeveeQuoteProps> = ({
  children,
}: LeveeQuoteProps): LiveElement => {
  const fiber = useFiber();
  const reconciler = useContext(ReactReconcilerContext);

  return useMemo(() => {
    const Resume = (childrenBuilder: LeveeBuilder) => {
      return yeet(() => React.createElement(React.Fragment, { key: fiber.id }, invokeBuilder(childrenBuilder)));
    };

    return quoteTo(reconciler,
      mapReduce(
        children,
        manifestBuilder,
        reduceBuilders,
        Resume,
        emptyBuilder,
      )
    );
  }, [fiber.id, reconciler, children]);
};

LeveeQuote.displayName = 'LeveeQuote';
