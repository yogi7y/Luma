// @vitest-environment jsdom
import React, { useState, type ReactNode } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { render, cleanup, screen, fireEvent } from "@testing-library/react";
import { palette } from "@luma/core";
import { DatePicker, type DatePickerRange } from "../src/Controls";
import { LumaProvider } from "../src/primitives";
import { rangeSummary } from "../src/controlValues";

vi.mock("react-native", () => ({
  View: "div",
  Text: "span",
  Pressable: ({
    children,
    onPress,
    accessibilityLabel,
    accessibilityState,
    style,
  }: {
    children: ReactNode;
    onPress: () => void;
    accessibilityLabel?: string;
    accessibilityState?: { selected?: boolean };
    style: unknown;
  }) => (
    <button
      aria-label={accessibilityLabel}
      aria-pressed={accessibilityState?.selected}
      data-fill={
        typeof style === "function"
          ? style({ pressed: false }).backgroundColor
          : undefined
      }
      onClick={onPress}
    >
      {children}
    </button>
  ),
  Animated: {
    View: "div",
    Value: class {
      setValue() {}
    },
  },
  AccessibilityInfo: {
    isReduceMotionEnabled: async () => true,
    addEventListener: () => ({ remove() {} }),
  },
}));
vi.mock("lucide-react-native", () => ({
  ChevronLeft: () => null,
  ChevronRight: () => null,
  ChevronDown: () => null,
}));
vi.mock("@expo-google-fonts/figtree", () => ({
  Figtree_400Regular: 1,
  Figtree_600SemiBold: 2,
  Figtree_700Bold: 3,
  useFonts: () => [true, null],
}));
afterEach(cleanup);
const day = (n: number) => new Date(2026, 11, n, 15);
const button = (name: string) => screen.getByRole("button", { name });
const tap = (name: string) => fireEvent.click(button(name));

for (const theme of ["Sage Light", "Rose Dark"] as const) {
  it(
    "orders inclusive cross-year ranges and supports restarting and clearing in " +
      theme,
    () => {
      function Demo() {
        const [range, set] = useState<DatePickerRange>([day(30)]);
        return <DatePicker mode="range" value={range} onChange={set} />;
      }
      render(
        <LumaProvider theme={theme}>
          <Demo />
        </LumaProvider>,
      );
      tap("Choose an end date");
      tap("Next month");
      tap("Jan 3, 2027");
      expect(button("5 days selected")).toBeTruthy();
      expect(button("Jan 1, 2027").dataset.fill).toBe(
        palette(theme)["background-selected"],
      );
      expect(button("Jan 3, 2027").dataset.fill).toBe(palette(theme).brand);
      expect(button("Jan 4, 2027").getAttribute("aria-pressed")).toBe("false");
      tap("Previous month");
      tap("Dec 20, 2026");
      tap("Dec 15, 2026");
      expect(button("6 days selected")).toBeTruthy();
      expect(screen.getByText("Start date").nextSibling?.textContent).toBe(
        "Dec 15, 2026",
      );
      expect(screen.getByText("End date").nextSibling?.textContent).toBe(
        "Dec 20, 2026",
      );
      tap("Clear range");
      expect(button("Choose a start date")).toBeTruthy();
      tap("Dec 1, 2026");
      tap("Dec 1, 2026");
      expect(button("1 day selected")).toBeTruthy();
    },
  );
  it("toggles multiple dates in chronological order in " + theme, () => {
    function Demo() {
      const [dates, set] = useState([day(15)]);
      return <DatePicker mode="multiple" value={dates} onChange={set} />;
    }
    render(
      <LumaProvider theme={theme}>
        <Demo />
      </LumaProvider>,
    );
    tap("1 selected");
    tap("Dec 2, 2026");
    tap("Dec 21, 2026");
    tap("Dec 15, 2026");
    expect(screen.getByText("Dec 2, 2026, Dec 21, 2026")).toBeTruthy();
    tap("Clear");
    expect(button("0 selected")).toBeTruthy();
    const target = button("Dec 8, 2026");
    fireEvent.click(target);
    expect(
      target.compareDocumentPosition(screen.getByText("Dec 8, 2026")) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(button("Dec 8, 2026")).toBe(target);
    fireEvent.click(target);
    expect(button("0 selected")).toBeTruthy();
  });
  it(
    "keeps single selection compatible and supports clearing in " + theme,
    () => {
      function Demo() {
        const [date, set] = useState<Date | null>(day(5));
        return (
          <DatePicker value={date} onChange={set} onClear={() => set(null)} />
        );
      }
      render(
        <LumaProvider theme={theme}>
          <Demo />
        </LumaProvider>,
      );
      tap("Dec 5, 2026");
      tap("Dec 7, 2026");
      expect(button("Dec 7, 2026")).toBeTruthy();
      expect(screen.queryByLabelText("Next month")).toBeNull();
      tap("Clear");
      expect(button("Choose date")).toBeTruthy();
    },
  );
}
it("counts calendar days across daylight saving time", () => {
  expect(rangeSummary(new Date(2026, 2, 7), new Date(2026, 2, 9))).toBe(
    "3 days selected",
  );
  expect(rangeSummary(new Date(2026, 9, 31), new Date(2026, 10, 2))).toBe(
    "3 days selected",
  );
});
