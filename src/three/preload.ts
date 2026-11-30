import { detectTier } from './quality'

/**
 * Starts downloading a lazy 3D chunk right away, while the page is still hydrating, instead of
 * after the component has mounted and decided it wants 3D. The `dynamic()` import of the same
 * module then finds it already loaded (or on its way). Devices without 3D download nothing.
 * Call at module scope, next to the `dynamic()` it speeds up.
 */
export function preload3D(...loads: (() => Promise<unknown>)[]): void {
  if (typeof window === 'undefined' || detectTier() === 'none') return
  for (const load of loads) void load().catch(() => undefined)
}
