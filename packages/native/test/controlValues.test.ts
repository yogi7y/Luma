import { test, expect } from "vitest";
import {
  calendarWeeks,
  sliderValue,
  filterOptions,
} from "../src/controlValues";
test("calendar includes leap day and aligns Sunday columns", () => {
  const weeks = calendarWeeks(2024, 1);
  expect(weeks[0][4]?.getDate()).toBe(1);
  expect(weeks[4][4]?.getDate()).toBe(29);
  expect(weeks.flat().filter(Boolean)).toHaveLength(29);
  expect(calendarWeeks(2026, 1)).toHaveLength(4);
});
test("calendar handles December rollover and six weeks", () => {
  expect(calendarWeeks(2026, 12)[0][5]?.getFullYear()).toBe(2027);
  expect(calendarWeeks(2026, 7)).toHaveLength(6);
});
test("slider clamps outside touches and rounds decimal steps relative to the minimum", () => {
  expect(sliderValue(30, 0, 25, 5)).toBe(25);
  expect(sliderValue(-9, 0, 25, 5)).toBe(0);
  expect(sliderValue(0.32, 0.1, 1, 0.2)).toBe(0.3);
});
test("search supports partial matches, no results and clearing", () => {
  const cities = ["Lisbon", "London", "Paris"];
  expect(filterOptions(cities, " IS ")).toEqual(["Lisbon", "Paris"]);
  expect(filterOptions(cities, "zzz")).toEqual([]);
  expect(filterOptions(cities, "")).toEqual(cities);
});
