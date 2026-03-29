/**
 * Ink reconciler + context — extracted so they can be imported
 * without pulling in the Node.js-only ink package.
 */
import type { LiveContext, LiveReconciler } from '@use-gpu/live';
import { makeReconciler, makeContext } from '@use-gpu/live';
import type React from 'react';

/** Ink reconciler - gathers Ink elements from the Live tree */
export const InkReconciler = makeReconciler<React.ReactElement>('InkReconciler');

/** Context to pass the reconciler to InkQuote components */
export const InkReconcilerContext: LiveContext<LiveReconciler<React.ReactElement>> = makeContext(undefined as any, 'InkReconcilerContext');
