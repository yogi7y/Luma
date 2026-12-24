import { it, expect } from "vitest";
import { sheetHeight } from "../src/sheet";
it("fits sheet content, controls and safe areas in the available frame", () => {
  expect(sheetHeight(874, 62, 120, 140, false)).toBe(260);
  expect(sheetHeight(874, 62, 120, 1200, false)).toBeCloseTo(786.6);
  expect(sheetHeight(874, 62, 120, 1200, true)).toBe(800);
  expect(sheetHeight(530, 62, 240, 560, false)).toBe(456);
  expect(sheetHeight(402, 0, 130, 880, false)).toBeCloseTo(361.8);
});
