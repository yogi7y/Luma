// @vitest-environment jsdom
import React from "react";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { ColorGuide } from "./ColorGuide";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it("updates all palette and role buttons without losing the inline view", async () => {
  const user = userEvent.setup();
  const { rerender } = render(<ColorGuide theme="Sage Light" />);
  expect(screen.getAllByRole("button")).toHaveLength(10);
  await user.click(screen.getByRole("button", { name: /Canvas #FAF6EF/ }));
  expect(await navigator.clipboard.readText()).toBe("#faf6ef");
  expect(await screen.findByRole("status")).toHaveProperty(
    "textContent",
    "Copied to clipboard",
  );
  await user.click(screen.getByText("Show all colors"));
  expect(screen.getAllByRole("button")).toHaveLength(52);
  expect(screen.getByText("Sage")).toBeTruthy();
  expect(screen.getByText("Fills pages, cards and dialogs.")).toBeTruthy();
  rerender(<ColorGuide theme="Rose Dark" />);
  expect(screen.getByText("Rose")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Red 300" })).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Action" }));
  expect(await navigator.clipboard.readText()).toBe("#ff879f");
  await user.click(screen.getByText("Show fewer colors"));
  expect(screen.getByText("#212123")).toBeTruthy();
});

it("selects the value for manual copy after a rejected clipboard write", async () => {
  const user = userEvent.setup();
  vi.spyOn(navigator.clipboard, "writeText").mockRejectedValueOnce(
    new Error("Denied"),
  );
  render(<ColorGuide theme="Sage Light" />);
  await user.click(screen.getByText("Canvas"));
  const field = (await screen.findByRole("textbox")) as HTMLTextAreaElement;
  expect(field.value.slice(field.selectionStart, field.selectionEnd)).toBe(
    "#faf6ef",
  );
  await user.keyboard("{Escape}");
  expect(document.activeElement).toBe(screen.getByText("Canvas"));
});

it("keeps the theme control accessible and restores focus and inline state", async () => {
  const user = userEvent.setup();
  function Playground() {
    const [theme, setTheme] = React.useState<"Sage Light" | "Rose Dark">(
      "Sage Light",
    );
    return (
      <>
        <header>
          <select
            aria-label="Theme"
            value={theme}
            onChange={() => setTheme("Rose Dark")}
          >
            <option>Sage Light</option>
            <option>Rose Dark</option>
          </select>
        </header>
        <ColorGuide theme={theme} />
      </>
    );
  }
  const { container } = render(<Playground />);
  const expand = screen.getByRole("button", { name: "Expand colors" });
  expand.focus();
  await user.keyboard("{Enter}");
  const view = within(screen.getByRole("dialog"));
  expect(view.getByLabelText("Theme")).toBeTruthy();
  expect(view.getByText("Semantic colors")).toBeTruthy();
  expect(document.activeElement).toBe(view.getByLabelText("Collapse colors"));
  await user.selectOptions(view.getByLabelText("Theme"), "Rose Dark");
  expect(view.getByText("Rose")).toBeTruthy();
  await user.keyboard("{Escape}");
  expect(screen.getByText("#212123")).toBeTruthy();
  expect(container.querySelector("header select")).toBeTruthy();
  expect(document.activeElement).toBe(screen.getByLabelText("Expand colors"));
  expect(screen.getByText("Show all colors")).toBeTruthy();
});
