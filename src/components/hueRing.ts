/**
 * A ring of colours at equal angles. The first is at the right and the others follow counterclockwise, as on the
 * wheel of macOS. CSS itself starts at the top and goes clockwise.
 */
export const hueRing = (colors: readonly string[]) =>
  `conic-gradient(from 90deg, ${[colors[0], ...colors.toReversed()].join(', ')})`
