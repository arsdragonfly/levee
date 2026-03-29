/**
 * LeveeInkRoot — TUI root for Levee.
 *
 * Provides InkElement as native element handler, sets surface='ink',
 * puts LeveeReconciler into ReactReconcilerContext, and renders the
 * builder tree into Ink.
 */
import type { LC, PropsWithChildren, LiveElement } from '@use-gpu/live';
import { useResource, provide, mapReduce, unquote, NativeElementHandlerContext } from '@use-gpu/live';
import React from 'react';
import { render as inkRender, type Instance as InkInstance } from 'ink';

import { ReactReconcilerContext } from '@use-gpu/react';
import { LeveeReconciler, LeveeSurfaceContext } from '@levee/shared/reconciler';
import { InkElement } from './tui';

const { reconcile, quote } = LeveeReconciler;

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

export type LeveeInkRootProps = PropsWithChildren<{}>;

export const LeveeInkRoot: LC<LeveeInkRootProps> = (props: LeveeInkRootProps): LiveElement => {
  const { children } = props;

  const inkInstance = useResource((dispose) => {
    const instance = inkRender(React.createElement(React.Fragment));
    dispose(() => {
      instance.unmount();
    });
    return instance;
  }, []) as InkInstance;

  const Resume = (builder: LeveeBuilder) => {
    const tree = invokeBuilder(builder);
    inkInstance.rerender(tree as React.ReactElement);
    return null;
  };

  return provide(LeveeSurfaceContext, 'ink' as const,
    provide(NativeElementHandlerContext, InkElement,
      provide(ReactReconcilerContext, LeveeReconciler,
        reconcile(quote(mapReduce(
          unquote(children),
          manifestBuilder,
          reduceBuilders,
          Resume,
          emptyBuilder,
        )))
      )
    )
  );
};

LeveeInkRoot.displayName = 'LeveeInkRoot';
