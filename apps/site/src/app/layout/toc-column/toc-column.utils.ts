import type { HeadingPosition } from './toc-column.types';

/**
 * The anchor of the last heading whose top has reached `threshold` (px from the viewport top).
 * Before any heading has, the first one is active. `null` when the page has no headings.
 */
export function findActiveAnchor(
  positions: readonly HeadingPosition[],
  threshold: number,
): string | null {
  let active: string | null = positions[0]?.anchor ?? null;
  for (const { anchor, top } of positions) {
    if (top !== null && top <= threshold) {
      active = anchor;
    }
  }
  return active;
}
