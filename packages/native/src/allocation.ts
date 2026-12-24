import type { allocationSegments } from "@luma/core";
type Segments = ReturnType<typeof allocationSegments>;
export const ringRadius = 119,
  ringStroke = 21,
  ringSize = 266;
export const ringGap = (share: number) => Math.min(0.007, share * 0.4);
export function allocationAt(
  segments: Segments,
  x: number,
  y: number,
  width: number,
  height = width,
) {
  const side = Math.min(width, height);
  if (!(side > 0)) return;
  // Match the centered SVG viewBox even when layout leaves space on one axis.
  const dx = ((x - width / 2) * ringSize) / side,
    dy = ((y - height / 2) * ringSize) / side;
  if (Math.abs(Math.hypot(dx, dy) - ringRadius) > ringStroke / 2) return;
  const turn = (Math.atan2(dx, -dy) / (2 * Math.PI) + 1) % 1;
  return segments.find(
    ({ start, share }) =>
      turn >= start + ringGap(share) / 2 &&
      turn < start + share - ringGap(share) / 2,
  )?.index;
}
