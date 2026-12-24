// @vitest-environment jsdom
import { afterEach, describe, it, expect, vi } from "vitest";
import { render, fireEvent, cleanup, screen } from "@testing-library/react";
import { LumaProvider, Button, Field, Chart } from "@luma/web";
import type { Theme } from "@luma/core";
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
function controls(theme: Theme, reduced = false) {
  const motion = Object.assign(new EventTarget(), { matches: reduced });
  vi.stubGlobal("matchMedia", () => motion);
  let now = 0,
    frame: FrameRequestCallback | undefined;
  vi.spyOn(performance, "now").mockImplementation(() => now);
  vi.stubGlobal("requestAnimationFrame", (f: FrameRequestCallback) => {
    frame = f;
    return 1;
  });
  vi.stubGlobal("cancelAnimationFrame", () => {
    frame = undefined;
  });
  function step(ms: number) {
    now += ms;
    const f = frame;
    frame = undefined;
    f?.(now);
  }
  const action = vi.fn();
  render(
    <LumaProvider theme={theme}>
      <Field label="Name" />
      <Button>Cancel</Button>
      <Button onPress={action}>Save</Button>
    </LumaProvider>,
  );
  const save = screen.getByText("Save");
  Object.defineProperty(save, "offsetWidth", {
    value: 120,
    configurable: true,
  });
  function press() {
    fireEvent.pointerDown(save, { button: 0, pointerId: 1 });
    save.focus();
  }
  return { save, step, action, press, motion };
}
describe.each(["Sage Light", "Rose Dark"] as const)("%s", (theme) => {
  it.each(["fresh", "Name", "Cancel"])(
    "holds the spring after focus transfer from %s",
    (origin) => {
      const { press, save, step } = controls(theme);
      if (origin === "Name") screen.getByLabelText("Name").focus();
      if (origin === "Cancel") screen.getByText("Cancel").focus();
      press();
      step(100);
      expect(Number(save.style.scale)).toBeCloseTo(0.9733, 2);
      fireEvent.pointerUp(save, { pointerId: 1 });
      step(500);
      expect(save.style.scale).toBe("");
    },
  );
  it("animates a five millisecond click from an input before the first frame", () => {
    const { press, save, step, action } = controls(theme);
    screen.getByLabelText("Name").focus();
    press();
    vi.mocked(performance.now).mockReturnValueOnce(5);
    fireEvent.pointerUp(save, { pointerId: 1 });
    fireEvent.click(save);
    expect(action).toHaveBeenCalledOnce();
    step(16);
    expect(Number(save.style.scale)).toBeGreaterThan(0.95);
    expect(Number(save.style.scale)).toBeLessThan(0.999);
  });
  it("responds to rapid clicks immediately, even during a hover spring", () => {
    const { save, step, action, press } = controls(theme);
    Object.defineProperty(save, "offsetWidth", { value: 70 });
    fireEvent.pointerOver(save, { pointerType: "mouse" });
    for (let i = 1; i <= 2; i++) {
      const start = Number(save.style.scale || 1);
      press();
      fireEvent.pointerUp(save, { pointerId: 1 });
      fireEvent.click(save);
      expect(action).toHaveBeenCalledTimes(i);
      step(16);
      expect(Number(save.style.scale)).toBeLessThan(start - 0.003);
      step(60);
    }
  });
  it("releases only the active key or pointer and honors interruption", () => {
    const { save, step, press, motion } = controls(theme);
    press();
    fireEvent.pointerCancel(window, { pointerId: 2 });
    step(100);
    expect(Number(save.style.scale)).toBeCloseTo(0.9733, 2);
    fireEvent.pointerCancel(window, { pointerId: 1 });
    step(500);
    expect(save.style.scale).toBe("");
    fireEvent.keyDown(save, { key: " " });
    fireEvent.keyUp(save, { key: "Shift" });
    step(100);
    expect(Number(save.style.scale)).toBeCloseTo(0.9733, 2);
    save.blur();
    step(500);
    expect(save.style.scale).toBe("");
    fireEvent.keyDown(save, { key: "Enter" });
    step(20);
    motion.matches = true;
    motion.dispatchEvent(new Event("change"));
    expect(save.style.scale).toBe("");
    press();
    step(100);
    expect(save.style.scale).toBe("");
  });
  it("previews nearest values, pins on click or tap and adapts to resizing", () => {
    const data = [10, 20, 30].map((value, i) => ({
      label: ["Mon", "Tue", "Wed"][i],
      value,
    }));
    const { container } = render(
      <LumaProvider theme={theme}>
        <Chart data={data} unit="visits" />
      </LumaProvider>,
    );
    const plot = container.querySelector("svg")!;
    let width = 500;
    vi.spyOn(plot, "getBoundingClientRect").mockImplementation(
      () => new DOMRect(100, 0, width, 145),
    );
    fireEvent.pointerMove(plot, { clientX: 320 });
    expect(screen.getByText("Tue · 20 visits")).toBeTruthy();
    fireEvent.click(plot, { clientX: 589 });
    fireEvent.pointerMove(plot, { clientX: 115 });
    expect(screen.getByText("Mon · 10 visits")).toBeTruthy();
    fireEvent.pointerLeave(plot);
    expect(screen.getByText("Wed · 30 visits")).toBeTruthy();
    width = 250;
    fireEvent.click(plot, { clientX: 220, pointerType: "touch" });
    expect(screen.getByText("Tue · 20 visits")).toBeTruthy();
    const tue = screen.getByText("Tue");
    tue.focus();
    fireEvent.keyDown(tue, { key: "ArrowRight" });
    expect(document.activeElement).toBe(screen.getByText("Wed"));
  });
  it("handles empty, missing and isolated points and resets on period change", () => {
    const draw = (values: (number | null)[], prefix = "Day") => (
      <LumaProvider theme={theme}>
        <Chart
          data={values.map((value, i) => ({ label: prefix + i, value }))}
          unit="tasks"
        />
      </LumaProvider>
    );
    const { container, rerender } = render(draw([]));
    expect(screen.getByText("No data")).toBeTruthy();
    rerender(draw([null, 12, null]));
    expect(screen.getByText("Day1 · 12 tasks")).toBeTruthy();
    fireEvent.click(screen.getByText("Day2"));
    expect(screen.getByText("Day2 · No data")).toBeTruthy();
    rerender(draw([1, 2, 3], "Week"));
    expect(screen.getByText("Week0 · 1 tasks")).toBeTruthy();
    rerender(draw([7]));
    expect(container.querySelector("circle")?.getAttribute("cx")).toBe("240");
  });
});
import { Canvas } from "@luma/web";
it.each(["Sage Light", "Rose Dark"] as const)(
  "keeps the outgoing flush layout during a closing spring in %s",
  (theme) => {
    vi.stubGlobal("matchMedia", () =>
      Object.assign(new EventTarget(), { matches: false }),
    );
    let frame: FrameRequestCallback;
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      frame = cb;
      return 1;
    });
    vi.stubGlobal("cancelAnimationFrame", () => {});
    const show = (open: boolean) => (
      <LumaProvider theme={theme}>
        <Canvas title="Test" flush={open} open={open} onClose={() => {}} />
      </LumaProvider>
    );
    const { rerender } = render(show(true));
    const pane = screen.getByRole("region");
    frame!(performance.now() + 1000);
    rerender(show(false));
    frame!(performance.now() + 35);
    expect(pane.hidden).toBe(false);
    expect(pane.dataset.layout).toBe("flush");
    frame!(performance.now() + 1000);
    expect(pane.hidden).toBe(true);
  },
);
