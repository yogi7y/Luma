// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  within,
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
        <FeedbackGallery iconsOnly />
      </LumaProvider>,
    );
    const show = screen.getByText("Save changes");
    fireEvent.focus(show);
    expect(screen.getByRole("tooltip").textContent).toBe("Save this draft");
    fireEvent.keyDown(show, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Success" }));
    const notification = screen.getByText("Changes saved");
    fireEvent.mouseEnter(notification);
    act(() => vi.advanceTimersByTime(4000));
    expect(notification.isConnected).toBe(true);
    fireEvent.mouseLeave(notification);
    act(() => vi.advanceTimersByTime(4000));
    expect(screen.queryByText("Changes saved")).toBeNull();
    for (const [label, message] of [
      ["Info", "Maintenance starts at 6 pm"],
      ["Warning", "Storage is almost full"],
      ["Error", "Couldn’t save changes"],
    ]) {
      fireEvent.click(screen.getByRole("button", { name: label }));
      const toast = screen
        .getByText(message)
        .closest(".lu-toast") as HTMLElement;
      expect(toast.style.backgroundColor).toBe(
        "var(--feedback-" + label.toLowerCase() + "-tint)",
      );
      fireEvent.click(within(toast).getByLabelText("Dismiss notification"));
    }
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
    const picker = screen.getByLabelText("Tone");
    fireEvent.change(picker, {
      target: { value: "warning" },
    });
    fireEvent.keyDown(picker, { key: "Enter" });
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
      <FeedbackGallery iconsOnly />
    </LumaProvider>,
  );
  expect(screen.getByRole("button", { name: "Icons" })).toBeTruthy();
  expect(screen.queryByText(/Lucide/i)).toBeNull();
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
        <FeedbackGallery iconsOnly />
      </LumaProvider>,
    );
    expect(screen.queryByRole("slider")).toBeNull();
    fireEvent.click(screen.getByText("Import next file"));
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe(
      "80",
    );
    const buttons = container.querySelectorAll<HTMLButtonElement>(
      "section h2 button.inspect-title",
    );
    expect(buttons).toHaveLength(8);
    expect(screen.queryByText("Keyboard shortcuts")).toBeNull();
    expect(screen.queryByText("No lists yet")).toBeNull();
    const defaults: Record<string, string> = {
      "Toast.tone": "info",
      "Toast.duration": "4000 ms",
      "CommandMenu.icons": "undefined",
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
      Toast: 4,
      Tooltip: 2,
      Confirmation: 6,
      CommandMenu: 3,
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
      const cards = panel.querySelectorAll(".inspector-props");
      expect(cards).toHaveLength(1);
      expect(cards[0].querySelector("pre")).toBeNull();
      const rows = panel.querySelector("dl")!.querySelectorAll("div:has(> dt)");
      if (component === "CommandMenu") {
        expect(cards[0].querySelectorAll("dl")[1].textContent).toContain(
          "readonly string[]",
        );
      }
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
      if (button.textContent === "Icons")
        expect(panel.textContent).toContain("only icon pack");
      await user.keyboard("{Escape}");
      expect(document.activeElement).toBe(button);
    }
  },
);
