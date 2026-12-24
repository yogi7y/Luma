// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { LumaProvider } from "@luma/web";
import { FeedbackGallery } from "./FeedbackGallery";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
it.each(["Sage Light", "Rose Dark"] as const)(
  "recovers shared documents in %s",
  (theme) => {
    vi.useFakeTimers();
    render(
      <LumaProvider theme={theme}>
        <FeedbackGallery />
      </LumaProvider>,
    );
    fireEvent.click(screen.getByText("Error"));
    fireEvent.click(screen.getByText("Try again"));
    expect(screen.getByText("Loading documents…")).toBeTruthy();
    fireEvent.click(screen.getByText("Empty"));
    act(() => vi.advanceTimersByTime(1600));
    fireEvent.click(screen.getByText("Share sample"));
    act(() => vi.advanceTimersByTime(1600));
    expect(screen.getByText("Research notes")).toBeTruthy();
  },
);

it.each(["Sage Light", "Rose Dark"] as const)(
  "shows keyboard feedback and restores focus in %s",
  (theme) => {
    vi.useFakeTimers();
    vi.stubGlobal("matchMedia", () =>
      Object.assign(new EventTarget(), { matches: true }),
    );
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function () {
      this.open = false;
    };
    render(
      <LumaProvider theme={theme}>
        <FeedbackGallery />
      </LumaProvider>,
    );
    const show = screen.getByText("Show notification");
    fireEvent.focus(show);
    expect(screen.getByRole("tooltip").textContent).toBe("Save changes");
    fireEvent.keyDown(show, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
    fireEvent.click(show);
    act(() => vi.advanceTimersByTime(4000));
    expect(screen.queryByText("Changes saved")).toBeNull();
    const trigger = screen.getByText("Open confirmation");
    act(() => trigger.focus());
    fireEvent.click(trigger);
    fireEvent.click(screen.getByText("Cancel"));
    expect(document.activeElement).toBe(trigger);
    fireEvent.click(trigger);
    fireEvent.click(screen.getByText("Delete draft"));
    expect(screen.getByText("Draft deleted · Demo")).toBeTruthy();
    fireEvent.click(screen.getByLabelText("Dismiss notification"));
    fireEvent.click(screen.getByLabelText("Callout details"));
    const panel = screen.getByRole("region", { name: "Callout details" });
    fireEvent.change(screen.getByLabelText("Tone"), {
      target: { value: "warning" },
    });
    expect(panel.textContent).toContain("Storage almost full");
    expect(panel.textContent).toContain("Variants");
  },
);
it("copies standalone SVG and runs a command from the keyboard", async () => {
  const writeText = vi.fn();
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  render(
    <LumaProvider>
      <FeedbackGallery />
    </LumaProvider>,
  );
  fireEvent.click(screen.getByText("Show all icons"));
  await act(async () => {
    fireEvent.click(screen.getByLabelText("Copy heart SVG"));
  });
  expect(writeText).toHaveBeenCalledWith(
    expect.stringContaining('xmlns="http://www.w3.org/2000/svg"'),
  );
  fireEvent.click(screen.getByText("Command menu"));
  const input = screen.getByRole("textbox");
  fireEvent.keyDown(input, { key: "ArrowDown" });
  fireEvent.keyDown(input, { key: "Enter" });
  expect(screen.getByRole("dialog", { name: "Delete draft?" })).toBeTruthy();
});
it("updates progress and previews each component in the details panel", () => {
  vi.stubGlobal("matchMedia", () =>
    Object.assign(new EventTarget(), { matches: true }),
  );
  render(
    <LumaProvider>
      <FeedbackGallery />
    </LumaProvider>,
  );
  fireEvent.change(screen.getByRole("slider"), { target: { value: "88" } });
  expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe(
    "88",
  );
  const buttons = screen.getAllByRole("button", { name: / details$/ });
  expect(buttons).toHaveLength(11);
  for (const button of buttons) {
    fireEvent.click(button);
    const panel = screen.getByRole("region", {
      name: button.getAttribute("aria-label")!,
    });
    for (const heading of ["Live preview", "Props", "Variants"])
      expect(panel.textContent).toContain(heading);
  }
});
