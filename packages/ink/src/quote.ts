/**
 * InkQuote — quote scope for Ink elements in a Live tree.
 *
 * Extracted into its own file so it can be imported without
 * pulling in the Node.js-only ink package (no ink import here).
 */
import type { LC, PropsWithChildren, LiveElement } from '@use-gpu/live';
import { useFiber, useMemo, useContext, yeet, quoteTo, mapReduce } from '@use-gpu/live';
import React from 'react';

import { InkReconciler, InkReconcilerContext } from './reconciler';

// Builder types (same as tui.ts / html.ts)
type InkBuilder = (() => React.ReactNode) | React.ReactNode;

const invokeBuilder = (b: InkBuilder): React.ReactNode =>
  typeof b === 'function' ? b() : b;

const manifestBuilder = (el: InkBuilder): InkBuilder =>
  () => [invokeBuilder(el)];

const reduceBuilders = (a: InkBuilder, b: InkBuilder): InkBuilder => {
  if (a == null) return b;
  if (b == null) return a;
  return () => [...(invokeBuilder(a) as React.ReactNode[]), ...(invokeBuilder(b) as React.ReactNode[])];
};

const emptyBuilder: InkBuilder = () => [];

export type InkQuoteProps = PropsWithChildren<unknown>;

/**
 * Quote scope for Ink elements in a Live tree — the TUI counterpart of ReactQuote.
 */
export const InkQuote: LC<InkQuoteProps> = ({
  children,
}: InkQuoteProps): LiveElement => {
  const fiber = useFiber();
  const reconciler = useContext(InkReconcilerContext);

  return useMemo(() => {
    const Resume = (childrenBuilder: InkBuilder) => {
      return yeet(() => React.createElement(React.Fragment, { key: fiber.id }, invokeBuilder(childrenBuilder)));
    };

    return quoteTo(reconciler,
      mapReduce(
        children,
        manifestBuilder,
        reduceBuilders,
        Resume,
        emptyBuilder
      )
    );
  }, [fiber.id, reconciler, children]);
};
