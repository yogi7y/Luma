import { expect, test } from "vitest";
import { palette, themeNames, radii, spacing } from "@luma/core";
import { nativePalette, transitionFrame } from "../src/theme";
import { spacingCorners } from "../src/corners";

const sage = nativePalette("Sage Light"),
  rose = nativePalette("Rose Dark");
test("spacing markers keep proportional corners and radius scale includes compact sizes", () => {
  expect(spacing.map((n) => spacingCorners(n).borderRadius)).toEqual([
    0.4, 0.8, 1.6, 2.4, 3.2, 4, 4, 4, 4,
  ]);
  expect(radii).toEqual([4, 8, 12, 14, 17, 20, 24, 28, 32]);
});
test("dark elevation uses dark shadows and increasingly bright surfaces", () => {
  expect(rose.shadow).toBe("#000000");
  expect(
    [rose.paper, rose.raised, rose.floating, rose.overlay].map((v) =>
      parseInt(v.slice(1, 3), 16),
    ),
  ).toEqual([33, 38, 43, 48]);
  expect(sage.raised).toBe(sage.paper);
});
test("switching back mid-transition starts at the current color", () => {
  const frame = transitionFrame(sage, rose, 80, false);
  expect(frame.paper).not.toBe(rose.paper);
  expect(frame.paper).not.toBe(sage.paper);
  expect(transitionFrame(frame, sage, 0, false).paper).toBe(frame.paper);
  expect(transitionFrame(frame, sage, 160, false)).toBe(sage);
  expect(transitionFrame(sage, rose, 50, true)).toBe(rose);
});

test.each(themeNames)("shares elevation with web in %s", (name) => {
  const c = nativePalette(name);
  const levels = [c.paper, c.raised, c.floating, c.overlay];
  expect(c).toEqual(palette(name));
  expect(new Set(levels).size).toBe(c.dark ? 4 : 1);
  if (c.dark) expect(c.desk).not.toBe(c.paper);
});
