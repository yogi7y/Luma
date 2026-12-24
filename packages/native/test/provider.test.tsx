// @vitest-environment jsdom
import React from "react";
import { act, render, fireEvent } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { LumaProvider, useColors } from "../src/primitives";
import { Theme, palette } from "@luma/core";

vi.mock("react-native", () => ({
  AccessibilityInfo: {
    isReduceMotionEnabled: async () => false,
    addEventListener: () => ({ remove() {} }),
  },
}));
vi.mock("lucide-react-native", () => ({}));
vi.mock("@expo-google-fonts/figtree", () => ({
  Figtree_400Regular: 1,
  Figtree_600SemiBold: 2,
  Figtree_700Bold: 3,
  useFonts: () => [true, null],
}));

function Probe() {
  const c = useColors();
  return <input aria-label="Draft" data-color={c.paper} />;
}
test("reversing a theme switch keeps focus and unsaved input", async () => {
  vi.useFakeTimers();
  const app = (theme: Theme) => (
    <LumaProvider theme={theme}>
      <Probe />
    </LumaProvider>
  );
  const view = render(app("Sage Light"));
  try {
    await act(async () => {
      await Promise.resolve();
    });
    const field = view.getByLabelText("Draft") as HTMLInputElement;
    field.focus();
    fireEvent.change(field, { target: { value: "Lisbon" } });
    view.rerender(app("Rose Dark"));
    act(() => vi.advanceTimersByTime(80));
    const middle = field.dataset.color;
    expect(middle).not.toBe(palette("Sage Light").paper);
    expect(middle).not.toBe(palette("Rose Dark").paper);
    view.rerender(app("Sage Light"));
    expect(field.dataset.color).toBe(middle);
    act(() => vi.advanceTimersByTime(200));
    expect(field.dataset.color).toBe(palette("Sage Light").paper);
    expect(document.activeElement).toBe(field);
    expect(field.value).toBe("Lisbon");
  } finally {
    view.unmount();
    vi.useRealTimers();
  }
});
