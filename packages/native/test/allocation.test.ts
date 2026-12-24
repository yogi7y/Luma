import { expect, it } from "vitest";
import { allocationSegments } from "@luma/core";
import { allocationAt } from "../src/allocation";
import { assets, classes } from "../../../apps/playground-native/holdings";
const segments = allocationSegments(
  classes.map((label) => ({
    label,
    color: "",
    value: assets
      .filter((a) => a.groups[0] === label)
      .reduce((n, a) => n + a.v, 0),
  })),
);
it("resolves reported iPhone touches to their painted class", () => {
  for (const [x, y, label] of [
    [289, 235, "Public equity"],
    [320, 305, "Public equity"],
    [81, 315, "Private equity"],
    [100, 375, "Private equity"],
  ] as const) {
    const i = allocationAt(segments, x - 68, y - 176, 266);
    expect(allocationAt(segments, x - 68, y - 126, 266, 366)).toBe(i);
    expect(allocationAt(segments, x - 18, y - 176, 366, 266)).toBe(i);
    expect(i === undefined ? null : classes[i]).toBe(label);
  }
});
it("keeps the center and gaps inactive and resolves every sector at two scales", () => {
  for (const width of [160, 266]) {
    const c = width / 2,
      r = (119 * width) / 266;
    expect(allocationAt(segments, c, c, width)).toBeUndefined();
    expect(allocationAt(segments, 0, 0, width)).toBeUndefined();
    for (const s of segments) {
      const hit = (turn: number) =>
        allocationAt(
          segments,
          c + Math.sin(turn * 2 * Math.PI) * r,
          c - Math.cos(turn * 2 * Math.PI) * r,
          width,
        );
      expect(hit(s.start)).toBeUndefined();
      expect(hit(s.start + s.share / 2)).toBe(s.index);
    }
  }
});
