import { radii } from "@luma/core";
export function corners(radius: (typeof radii)[number] = 17) {
  return { borderCurve: "continuous", borderRadius: radius } as const;
}
