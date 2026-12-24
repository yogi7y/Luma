import { defaultRadius } from "@luma/core";
export function corners(radius: number = defaultRadius) {
  return { borderCurve: "continuous", borderRadius: radius } as const;
}
export function spacingCorners(width: number) {
  return corners(Math.min(4, width / 5));
}
