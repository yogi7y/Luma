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
import userEvent from "@testing-library/user-event";
import { FeedbackGallery } from "./FeedbackGallery";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
it.each(["Sage Light", "Rose Dark"] as const)(
  "creates a list and recovers activity in %s",
  (theme) => {
    vi.useFakeTimers();
    render(
      <LumaProvider theme={theme}>
        <FeedbackGallery />
      </LumaProvider>,
    );
    fireEvent.click(screen.getByText("Try again"));
    expect(screen.getByText("Refreshing activity…")).toBeTruthy();
    expect(screen.queryByText("Try again")).toBeNull();
    fireEvent.click(screen.getByText("Create list"));
    fireEvent.change(screen.getByLabelText("List name"), {
      target: { value: "Weekend plans" },
    });
    fireEvent.click(screen.getByText("Save list"));
    act(() => vi.advanceTimersByTime(1600));
    expect(screen.getByText("Weekend plans")).toBeTruthy();
    expect(screen.getByText("Activity updated")).toBeTruthy();
    fireEvent.click(screen.getByText("Simulate error"));
    expect(screen.getByText("Try again")).toBeTruthy();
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
    const show = screen.getByText("Save changes");
    fireEvent.focus(show);
    expect(screen.getByRole("tooltip").textContent).toBe("Save this draft");
    fireEvent.keyDown(show, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
    fireEvent.click(screen.getByText("Show notification"));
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
    fireEvent.click(screen.getByRole("button", { name: "Callout" }));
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
  fireEvent.click(screen.getByText("Open command menu"));
  const input = screen.getByRole("textbox");
  fireEvent.keyDown(input, { key: "ArrowDown" });
  fireEvent.keyDown(input, { key: "Enter" });
  expect(screen.getByRole("dialog", { name: "Delete draft?" })).toBeTruthy();
});
it.each(["Sage Light", "Rose Dark"] as const)(
  "opens every inspector from its heading in %s",
  async (theme) => {
    vi.stubGlobal("matchMedia", () =>
      Object.assign(new EventTarget(), { matches: true }),
    );
    const user = userEvent.setup();
    const { container } = render(
      <LumaProvider theme={theme}>
        <FeedbackGallery />
      </LumaProvider>,
    );
    expect(screen.queryByRole("slider")).toBeNull();
    fireEvent.click(screen.getByText("Import next file"));
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe(
      "80",
    );
    const buttons =
      container.querySelectorAll<HTMLButtonElement>("section h3 button");
    expect(buttons).toHaveLength(13);
    const defaults: Record<string, string> = {
      "Toast.duration": "4000 ms",
      "Confirmation.destructive": "false",
      "Icon.size": "20 px",
      "Icon.label": "undefined",
      "Shortcut.label": "undefined",
      "Loading.lines": "2",
      "Skeleton.lines": "2",
      "Empty.action": "undefined",
    };
    const counts: Record<string, number> = {
      Status: 2,
      Callout: 3,
      Toast: 3,
      Tooltip: 2,
      Confirmation: 6,
      CommandMenu: 2,
      Icon: 3,
      Shortcut: 2,
      Loading: 3,
      Empty: 4,
      Error: 4,
      Progress: 2,
      Skeleton: 1,
    };
    for (const button of buttons) {
      button.focus();
      await user.keyboard("{Enter}");
      const panel = screen.getByRole("region");
      for (const heading of [
        "Live preview",
        "Usage",
        "Props",
        "Variants",
        "Example",
      ])
        expect(panel.textContent).toContain(heading);
      const component = panel.getAttribute("aria-label")!.split(" ")[0];
      const rows = panel.querySelectorAll("dl > div");
      expect(rows).toHaveLength(counts[component]);
      for (const row of rows) {
        const prop = row.querySelector("dt")!.textContent;
        const type = row.querySelector("code")!.textContent;
        const fallback = defaults[component + "." + prop];
        expect(type).toBeTruthy();
        expect(row.textContent).toContain(
          fallback ? "Optional · Default " + fallback : "Required",
        );
        if (prop.startsWith("on")) expect(type).toBe("() => void");
        if (prop === "commands")
          expect(type).toBe("Record<string, () => void>");
      }
      expect(panel.querySelector("pre code")?.textContent).toContain(
        'from "@luma/web";\n',
      );
      if (button.textContent?.includes("Lucide"))
        expect(panel.textContent).toContain("only icon pack");
      await user.keyboard("{Escape}");
      expect(document.activeElement).toBe(button);
    }
  },
);
