// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import {
  cleanup,
  render,
  screen,
  fireEvent,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LumaProvider } from "@luma/web";
import { DatePicker } from "../../../packages/web/src/Controls";
import { ControlsGallery } from "./ControlsGallery";
afterEach(cleanup);
it.each(["Sage Light", "Rose Dark"] as const)(
  "exercises selection, fields, navigation and Canvas in %s",
  async (theme) => {
    const user = userEvent.setup();
    render(
      <LumaProvider theme={theme}>
        <ControlsGallery />
      </LumaProvider>,
    );
    const mixed = screen.getByLabelText<HTMLInputElement>("Select all files");
    expect(mixed.indeterminate).toBe(true);
    await user.click(mixed);
    expect(mixed.indeterminate).toBe(false);
    await user.click(screen.getByLabelText("Can edit"));
    await user.keyboard("{ArrowRight}");
    expect(screen.getByLabelText<HTMLInputElement>("Can view").checked).toBe(
      true,
    );
    await user.click(screen.getByText("Day"));
    await user.keyboard("{ArrowRight}");
    expect(screen.getByText("Week").getAttribute("aria-pressed")).toBe("true");
    await user.click(screen.getByText("Research"));
    expect(screen.getByText("Research").getAttribute("aria-pressed")).toBe(
      "true",
    );
    fireEvent.change(screen.getByRole("slider"), { target: { value: "77" } });
    expect(screen.getByText("77%")).toBeTruthy();
    await user.type(screen.getByRole("searchbox"), "studio");
    expect(screen.getByText("No matching files")).toBeTruthy();
    await user.clear(screen.getByRole("searchbox"));
    await user.type(screen.getByLabelText("Project notes"), "Ready");
    expect(
      screen.getByLabelText<HTMLTextAreaElement>("Project notes").value,
    ).toBe("Ready");
    await user.click(screen.getByText("Next"));
    expect(screen.getByText("Roadmap")).toBeTruthy();
    await user.click(screen.getByText("Shared"));
    expect(screen.getByText("Page 1 of 2")).toBeTruthy();
    const trigger = screen.getByRole("button", { name: "Inspect Checkbox" });
    await user.click(trigger);
    const panel = within(
      screen.getByRole("region", { name: "Checkbox details" }),
    );
    await user.click(panel.getByLabelText("Email updates"));
    expect(
      panel.getByLabelText<HTMLInputElement>("Email updates").checked,
    ).toBe(false);
    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(trigger);
  },
);
it("moves focus across leap day and year boundaries before committing", async () => {
  const user = userEvent.setup(),
    change = vi.fn();
  render(
    <LumaProvider>
      <DatePicker value={new Date(2024, 0, 31)} onChange={change} />
    </LumaProvider>,
  );
  screen.getByRole("button", { pressed: true }).focus();
  await user.keyboard("{PageDown}");
  expect(document.activeElement?.textContent).toBe("29");
  await user.keyboard("{ArrowRight}");
  expect(change).not.toHaveBeenCalled();
  await user.keyboard("{Enter}");
  expect(change).toHaveBeenCalledWith(new Date(2024, 2, 1));
  await user.keyboard("{Shift>}{PageUp}{/Shift}{Enter}");
  expect(change).toHaveBeenLastCalledWith(new Date(2023, 2, 1));
});
it("opens every control with a working preview and documentation", async () => {
  const user = userEvent.setup();
  render(
    <LumaProvider>
      <ControlsGallery />
    </LumaProvider>,
  );
  const triggers = screen.getAllByRole("button", { name: /^Inspect / });
  expect(triggers).toHaveLength(14);
  for (const button of triggers) {
    await user.click(button);
    const pane = within(
      screen.getByRole("region", { name: button.textContent + " details" }),
    );
    for (const heading of ["Live preview", "Props", "Variants"])
      expect(pane.getByText(heading)).toBeTruthy();
    await user.click(pane.getByLabelText("Close canvas"));
    expect(document.activeElement).toBe(button);
  }
});
it("browses months without selecting and returns to today", async () => {
  const user = userEvent.setup();
  render(
    <LumaProvider>
      <ControlsGallery />
    </LumaProvider>,
  );
  const calendar = within(screen.getByRole("group", { name: "Choose date" }));
  await user.click(calendar.getByLabelText("Previous month"));
  expect(calendar.queryByRole("button", { pressed: true })).toBeNull();
  await user.click(calendar.getByText("1"));
  expect(calendar.getByRole("button", { pressed: true }).textContent).toBe("1");
  await user.click(calendar.getByText("Today"));
  expect(
    calendar
      .getByRole("button", { pressed: true })
      .getAttribute("aria-current"),
  ).toBe("date");
});
