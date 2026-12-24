// @vitest-environment jsdom
import React, { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LumaProvider } from "@luma/web";
import { CommandMenu } from "../../../packages/web/src/CommandMenu";

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
describe.each(["Sage Light", "Rose Dark"] as const)("%s", (theme) => {
  async function setup() {
    const run = vi.fn(),
      outer = vi.fn();
    function Demo() {
      const [open, setOpen] = useState(false);
      return (
        <LumaProvider theme={theme}>
          <div onKeyDown={outer}>
            <button onClick={() => setOpen(true)}>Launch</button>
            {open && (
              <CommandMenu
                commands={{
                  "Reopen project": vi.fn(),
                  "Open project": run,
                  "Open settings": vi.fn(),
                }}
                onClose={() => setOpen(false)}
              />
            )}
          </div>
        </LumaProvider>
      );
    }
    const user = userEvent.setup();
    render(<Demo />);
    const trigger = screen.getByText("Launch");
    await user.click(trigger);
    const input = screen.getByLabelText("Search");
    expect(document.activeElement).toBe(input);
    return { user, run, outer, trigger, input };
  }
  it("ranks matches and runs the active command without triggering shortcuts", async () => {
    const { user, run, outer, trigger, input } = await setup();
    await user.keyboard("oppr");
    expect(
      screen.getByRole("option", { selected: true }).textContent,
    ).toContain("Open project");
    await user.keyboard("{Control>}n{/Control}");
    expect(
      screen.getByRole("option", { selected: true }).textContent,
    ).toContain("Reopen project");
    await user.keyboard("{Control>}p{/Control}");
    expect(input.getAttribute("aria-activedescendant")).toBe(
      screen.getByRole("option", { selected: true }).id,
    );
    await user.keyboard("{Enter}");
    expect(run).toHaveBeenCalledOnce();
    expect(outer).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(trigger);
  });
  it("filters actions, copies the selected label and backs out in order", async () => {
    const { user, trigger, outer } = await setup();
    await user.keyboard("{ArrowDown}{Meta>}k{/Meta}copy{Enter}");
    expect(await navigator.clipboard.readText()).toBe("Open project");
    expect(screen.getByRole("status").textContent).toContain("Copied");
    await user.keyboard("{Control>}k{/Control}zzz");
    expect(screen.getByText("No matches")).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(
      screen.getByRole("option", { selected: true }).textContent,
    ).toContain("Open project");
    expect(outer).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(trigger);
  });
  it("supports pointer actions, pinning, and an empty command list", async () => {
    const { user, input, run } = await setup();
    await user.hover(screen.getByText("Open project"));
    await user.click(screen.getByRole("button", { name: /Actions/ }));
    await user.click(screen.getByText("Pin command"));
    expect(screen.getByText("Pinned")).toBeTruthy();
    expect(screen.getAllByRole("option")[0].textContent).toContain(
      "Open project",
    );
    await user.keyboard("{Control>}k{/Control}");
    await user.click(screen.getByText("Unpin command"));
    await user.type(input, "zzz");
    await user.keyboard("{ArrowDown}{Enter}");
    expect(run).not.toHaveBeenCalled();
    expect(screen.getByText("No matches")).toBeTruthy();
    await user.clear(input);
    await user.click(screen.getByText("Open project"));
    expect(run).toHaveBeenCalledOnce();
  });
  it("scrolls the selection into view and runs from the action panel", async () => {
    const { user, run, input } = await setup();
    const option = screen.getByRole("option", { name: "Open project" });
    option.scrollIntoView = vi.fn();
    const combo = screen.getByRole("combobox");
    expect(combo.contains(input)).toBe(true);
    expect(combo.getAttribute("aria-controls")).toBe(
      screen.getByRole("listbox").id,
    );
    await user.keyboard("{ArrowDown}");
    expect(option.scrollIntoView).toHaveBeenCalledWith({ block: "nearest" });
    await user.keyboard("{Control>}k{/Control}run{Enter}");
    expect(run).toHaveBeenCalledOnce();
  });
  it("ignores a late clipboard result after reopening actions", async () => {
    const { user } = await setup();
    let finish!: () => void;
    vi.spyOn(navigator.clipboard, "writeText").mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    await user.keyboard(
      "{Control>}k{/Control}copy{Enter}{Escape}{Control>}k{/Control}pin",
    );
    finish();
    await Promise.resolve();
    expect(screen.getByLabelText("Search actions")).toBe(
      document.activeElement,
    );
    expect(screen.getByRole("option", { name: "Pin command" })).toBeTruthy();
  });
  it("reports a blocked copy and lets Escape return to the command", async () => {
    const { user, input } = await setup();
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValueOnce(
      Error("Denied"),
    );
    await user.keyboard("{Control>}k{/Control}copy{Enter}");
    expect(await screen.findByRole("alert")).toBeTruthy();
    fireEvent(
      screen.getByRole("dialog"),
      new Event("cancel", { cancelable: true }),
    );
    expect(document.activeElement).toBe(input);
  });
});
