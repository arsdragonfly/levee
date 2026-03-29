/**
 * Levee reconciler + surface detection hooks.
 *
 * Each root provides a reconciler into ReactReconcilerContext:
 *   - LeveeReactRoot delegates to upstream ReactRoot (uses ReactReconciler)
 *   - LeveeInkRoot provides LeveeReconciler
 *
 * LeveeQuote reads from ReactReconcilerContext so it works with either.
 * The active root also sets LeveeSurfaceContext so components can branch
 * per-surface via useIsReact() / useIsInk().
 */
import { makeReconciler, makeContext, useContext } from '@use-gpu/live';
import type { LiveContext, LiveReconciler } from '@use-gpu/live';

export type LeveeSurface = 'react' | 'ink';

/** Reconciler used by LeveeInkRoot (web side uses upstream ReactReconciler) */
export const LeveeReconciler: LiveReconciler<any> = makeReconciler<any>('LeveeReconciler');

/** Context indicating which surface is active */
export const LeveeSurfaceContext: LiveContext<LeveeSurface> = makeContext<LeveeSurface>('react', 'LeveeSurfaceContext');

/** Returns true when running on the web (React DOM) surface */
export const useIsReact = (): boolean => useContext(LeveeSurfaceContext) === 'react';

/** Returns true when running on the TUI (Ink) surface */
export const useIsInk = (): boolean => useContext(LeveeSurfaceContext) === 'ink';
