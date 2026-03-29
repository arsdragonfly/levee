/**
 * @levee/ink — Ink/TUI provider for @use-gpu/live
 *
 * Analogous to @use-gpu/react's html.ts, but renders to the terminal via Ink.
 * The same Live fiber tree that produces <div>/<span> for the web
 * produces <Box>/<Text> for the TUI through NativeElementHandlerContext.
 *
 * Mirrors the full reconcile/quote/unquote pattern from ReactRoot/ReactQuote
 * so that InkQuote can be used for two-way Live↔Ink nesting.
 */

import type { LC, PropsWithChildren, LiveElement, LiveNode } from '@use-gpu/live';
import { useResource, useMemo, yeet, provide, mapReduce, unquote, NativeElementHandlerContext } from '@use-gpu/live';

import React from 'react';
import { render as inkRender, type Instance as InkInstance } from 'ink';

import { TAG_MAP, DEFAULT_TAG } from './tag-map';
import { InkReconciler, InkReconcilerContext } from './reconciler';

// Re-export for external consumers
export { InkReconciler, InkReconcilerContext } from './reconciler';
export { InkQuote } from './quote';
export type { InkQuoteProps } from './quote';

const { reconcile, quote } = InkReconciler;

// ─── Builder pattern (same as html.ts) ──────────────────────────────────────

/**
 * An InkBuilder is a thunk-wrapped React node destined for Ink's reconciler.
 * Exactly the same pattern as ReactBuilder in html.ts — the only difference
 * is that the leaf createElement calls produce Ink components, not DOM elements.
 */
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

// ─── InkElement ─────────────────────────────────────────────────────────────

export type InkElementProps = {
  tag: string;
  props: Record<string, any>;
  children?: LiveNode<any>;
};

/**
 * Live component for Ink TUI elements.
 *
 * This is the TUI counterpart of HTMLElement from @use-gpu/react.
 * When Live JSX encounters a string tag like `<div>` or `<span>`,
 * NativeElementHandlerContext routes it here instead of HTMLElement.
 *
 * InkElement maps the HTML tag to an Ink component (Box, Text, etc.)
 * and yeets a builder thunk — exactly the same pattern as HTMLElement,
 * but the createElement call at the leaf targets Ink's component tree.
 */
export const InkElement: LC<InkElementProps> = ({
  tag,
  props: elementProps,
  children,
}: InkElementProps): LiveElement => {
  return useMemo(() => {
    const mapping = TAG_MAP[tag] || DEFAULT_TAG;
    const mappedProps = mapping.mapProps ? mapping.mapProps(elementProps) : elementProps;

    const Resume = (childrenBuilder: InkBuilder) => {
      return yeet(() =>
        React.createElement(mapping.component, mappedProps, invokeBuilder(childrenBuilder))
      );
    };

    return mapReduce(
      children,
      manifestBuilder,
      reduceBuilders,
      Resume,
      emptyBuilder,
    );
  }, [tag, elementProps, children]);
};

// ─── InkRoot ────────────────────────────────────────────────────────────────

export type InkRootProps = PropsWithChildren<{}>;

/**
 * Root for Ink TUI rendering — the TUI counterpart of ReactRoot.
 *
 * Collects all yeeted InkBuilders from the Live tree and feeds
 * the composed React element tree to Ink's `render()`.
 *
 * Uses the full `reconcile(quote(mapReduce(unquote(...))))` pattern
 * so that `InkQuote` / `Unquote` nesting works correctly — exactly
 * mirroring ReactRoot's architecture.
 *
 * Usage:
 * ```tsx
 * import React, { render } from '@use-gpu/live';
 * import { InkRoot } from '@levee/ink';
 *
 * render(
 *   <InkRoot>
 *     <App />
 *   </InkRoot>
 * );
 * ```
 */
export const InkRoot: LC<InkRootProps> = (props: InkRootProps) => {
  const { children } = props;

  // Create the Ink instance once; rerender on every Live update
  const inkInstance = useResource((dispose) => {
    // Boot Ink with an empty fragment; we'll rerender immediately
    const instance = inkRender(React.createElement(React.Fragment));

    dispose(() => {
      instance.unmount();
    });

    return instance;
  }, []) as InkInstance;

  // Resume: invoke the composed builder and push into Ink
  const Resume = (builder: InkBuilder) => {
    const tree = invokeBuilder(builder);
    inkInstance.rerender(tree as React.ReactElement);
    return null;
  };

  // Provide InkElement as the native element handler and InkReconciler via context,
  // then reconcile with quote/unquote — exactly mirroring ReactRoot.
  return provide(NativeElementHandlerContext, InkElement,
    provide(InkReconcilerContext, InkReconciler,
      reconcile(quote(mapReduce(
        unquote(children),
        manifestBuilder,
        reduceBuilders,
        Resume,
        emptyBuilder,
      )))
    )
  );
};


