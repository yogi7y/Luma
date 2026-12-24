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
import { LumaProvider, DatePicker, Dropdown, Pagination } from "@luma/web";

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
    expect(
      within(
        screen.getByRole("navigation", { name: "Pagination" }).parentElement!,
      ).getByText("Roadmap"),
    ).toBeTruthy();
    await user.type(screen.getByRole("searchbox"), "e");
    expect(screen.getByText("Page 2 of 3")).toBeTruthy();
    const trigger = screen.getByRole("button", { name: "Checkbox" });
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
  const triggers = screen
    .getAllByRole("heading")
    .filter((heading) => within(heading).queryByRole("button"))
    .map((heading) => within(heading).getByRole("button"));
  expect(triggers).toHaveLength(15);
  for (const button of triggers) {
    const section = button.closest("section")!;
    expect(section.querySelectorAll(":scope > .lu-card")).toHaveLength(1);
    expect(section.querySelector(":scope > .cap h2 button")).toBe(button);
    button.focus();
    await user.keyboard("{Enter}");
    const pane = within(
      screen.getByRole("region", { name: button.textContent + " details" }),
    );
    for (const heading of ["Live preview", "Usage", "Props", "Variants"])
      expect(pane.getByText(heading)).toBeTruthy();
    expect(
      pane.getByText(
        (_, el) =>
          el?.tagName === "CODE" &&
          !!el.textContent?.startsWith("<" + button.textContent + " "),
      ),
    ).toBeTruthy();
    if (button.textContent !== "Breadcrumbs")
      expect(pane.getByText("onChange", { selector: "strong" })).toBeTruthy();
    await user.keyboard("{Escape}");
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
it.each(["Sage Light", "Rose Dark"] as const)(
  "filters, selects, dismisses and clears the dropdown in %s",
  async (theme) => {
    const user = userEvent.setup();
    render(
      <LumaProvider theme={theme}>
        <ControlsGallery />
      </LumaProvider>,
    );
    const combo = screen.getByRole<HTMLInputElement>("combobox", {
      name: "Project owner",
    });
    await user.click(combo);
    expect(
      within(screen.getByRole("listbox")).getByRole("option", {
        selected: true,
      }).textContent,
    ).toBe("Maya Chen");
    await user.keyboard("{ArrowDown}{Enter}");
    expect(combo.value).toBe("Sam Rivera");
    expect(document.activeElement).toBe(combo);
    await user.type(combo, "xyz");
    expect(screen.getByText("No matches")).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(combo.value).toBe("Sam Rivera");
    await user.type(combo, "may");
    expect(
      within(screen.getByRole("listbox")).getAllByRole("option"),
    ).toHaveLength(1);
    await user.click(screen.getByRole("option", { name: "Maya Chen" }));
    expect(combo.value).toBe("Maya Chen");
    await user.click(screen.getByLabelText("Clear Project owner"));
    expect(combo.value).toBe("");
    expect(document.activeElement).toBe(combo);
    await user.click(screen.getByRole("button", { name: "Dropdown" }));
    const pane = within(
      screen.getByRole("region", { name: "Dropdown details" }),
    );
    const preview = pane.getByRole("combobox", { name: "Project owner" });
    await user.click(preview);
    await user.click(pane.getByRole("option", { name: "Alex Kim" }));
    expect(preview.getAttribute("aria-expanded")).toBe("true");
    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(preview);
    expect(preview.getAttribute("aria-expanded")).toBe("false");
    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Dropdown" }),
    );
  },
);
it("keeps the Components breadcrumb on the components route", async () => {
  const user = userEvent.setup();
  const original = location.href;
  try {
    history.replaceState(null, "", "#components");
    render(
      <LumaProvider>
        <ControlsGallery />
      </LumaProvider>,
    );
    const crumbs = within(
      screen.getByRole("navigation", { name: "Breadcrumb" }),
    );
    expect(crumbs.getByText("Library").getAttribute("href")).toBe(
      "#foundations",
    );
    const link = crumbs.getByRole("link", { name: "Components" });
    expect(link.getAttribute("href")).toBe("#components");
    await user.click(link);
    expect(location.hash).toBe("#components");
  } finally {
    history.replaceState(null, "", original);
  }
});
it("supports select-only and disabled dropdowns", async () => {
  const user = userEvent.setup(),
    onChange = vi.fn();
  render(
    <LumaProvider>
      <Dropdown
        label="City"
        options={["Paris", "London"]}
        value={null}
        searchable={false}
        onChange={onChange}
      />
      <Dropdown
        label="Locked"
        options={["Paris"]}
        value="Paris"
        disabled
        onChange={onChange}
      />
    </LumaProvider>,
  );
  const city = screen.getByRole<HTMLInputElement>("combobox", { name: "City" });
  expect(city.readOnly).toBe(true);
  await user.tab();
  await user.keyboard("{ArrowUp}{Enter}");
  expect(onChange).toHaveBeenCalledWith("London");
  await user.click(screen.getByLabelText("Locked"));
  expect(screen.queryByRole("listbox")).toBeNull();
});
it.each(["Sage Light", "Rose Dark"] as const)(
  "keeps all tab demos independent and switches inspector variants in %s",
  async (theme) => {
    const user = userEvent.setup();
    render(
      <LumaProvider theme={theme}>
        <ControlsGallery />
      </LumaProvider>,
    );
    const tabs = within(
      screen.getByRole("tablist", { name: "Project details" }),
    );
    tabs.getByRole("tab", { selected: true }).focus();
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(
      tabs.getByRole("tab", { name: "Files", selected: true }),
    );
    expect(
      screen.getByRole("tabpanel", { name: "Files" }).textContent,
    ).toContain("Brand assets");
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(
      tabs.getByRole("tab", { name: "Overview" }),
    );
    await user.keyboard("{ArrowLeft}{Home}{ArrowRight}");
    expect(document.activeElement).toBe(
      tabs.getByRole("tab", { name: "Updates" }),
    );
    expect(
      screen.getByRole("tab", { name: "Upcoming", selected: true }),
    ).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Tabs" }));
    const pane = within(screen.getByRole("region", { name: "Tabs details" }));
    await user.selectOptions(pane.getByLabelText("Variant"), "pill");
    await user.click(pane.getByRole("tab", { name: "Unread" }));
    expect(pane.getByRole("tabpanel").textContent).toContain("3 unread");
    expect(
      screen.getByRole("tab", { name: "Updates", selected: true }),
    ).toBeTruthy();
  },
);
it("bounds long pagination, exposes direct jumps and clamps stale pages", async () => {
  const user = userEvent.setup(),
    onChange = vi.fn();
  const view = (page: number, pages: number) => (
    <LumaProvider>
      <Pagination page={page} pages={pages} onChange={onChange} />
    </LumaProvider>
  );
  const { rerender } = render(view(500, 1000));
  expect(screen.getAllByRole("button").length).toBeLessThanOrEqual(9);
  expect(screen.getByRole("button", { current: "page" }).textContent).toBe(
    "500",
  );
  await user.click(screen.getByRole("button", { name: "Page 1000" }));
  expect(onChange).toHaveBeenCalledWith(1000);
  const jump = screen.getByRole("spinbutton", { name: "Go to page" });
  await user.click(jump);
  await user.keyboard("723{Enter}");
  expect(onChange).toHaveBeenLastCalledWith(723);
  rerender(view(500, 4));
  expect(
    screen.getByRole<HTMLButtonElement>("button", { name: "Next" }).disabled,
  ).toBe(true);
  await user.click(screen.getByRole("button", { name: "Previous" }));
  expect(onChange).toHaveBeenLastCalledWith(3);
  rerender(view(1, 0));
  expect(screen.queryByRole("navigation")).toBeNull();
});

it.each(["Sage Light", "Rose Dark"] as const)(
  "keeps date modes independent and supports clearing in %s",
  async (theme) => {
    const user = userEvent.setup();
    render(
      <LumaProvider theme={theme}>
        <ControlsGallery />
      </LumaProvider>,
    );
    const section = within(document.querySelector<HTMLElement>("#calendar")!);
    const dates = within(section.getByRole("group", { name: "Choose date" }));
    await user.click(section.getByText("Multiple"));
    await user.click(dates.getByText("3"));
    await user.click(dates.getByText("9"));
    await user.click(dates.getByText("3"));
    expect(dates.getByRole("button", { pressed: true }).textContent).toBe("9");
    await user.click(section.getByText("Range"));
    await user.click(dates.getByText("12"));
    expect(dates.getByRole("status").textContent).toContain(
      "Choose an end date",
    );
    await user.click(dates.getByText("8"));
    expect(dates.getAllByRole("button", { pressed: true })).toHaveLength(5);
    expect(dates.getByText("8").dataset.range).toBe("start");
    expect(dates.getByText("10").dataset.range).toBe("inside");
    expect(dates.getByText("12").dataset.range).toBe("end");
    await user.click(dates.getByText("26"));
    await user.click(dates.getByLabelText("Next month"));
    await user.click(dates.getByText("2"));
    expect(dates.getByText("1").dataset.range).toBe("inside");
    expect(dates.getByText("2").dataset.range).toBe("end");
    await user.click(dates.getByText("Clear range"));
    expect(dates.queryByRole("button", { pressed: true })).toBeNull();
    await user.click(section.getByText("Multiple"));
    expect(dates.getByRole("button", { pressed: true }).textContent).toBe("9");
    expect(dates.getByRole("status").textContent).toContain("1 selected");
    await user.click(dates.getByText("Clear"));
    expect(dates.queryByRole("button", { pressed: true })).toBeNull();
    await user.click(section.getByText("Single"));
    await user.click(dates.getByText("Clear"));
    expect(dates.queryByRole("button", { pressed: true })).toBeNull();
    await user.click(section.getByText("DatePicker"));
    const pane = within(
      screen.getByRole("region", { name: "DatePicker details" }),
    );
    await user.click(pane.getByText("Range"));
    expect(
      pane.getByRole("button", { name: "Range", pressed: true }),
    ).toBeTruthy();
    expect(
      pane.getByText(
        (_, el) =>
          el?.tagName === "CODE" && !!el.textContent?.includes('mode="range"'),
      ),
    ).toBeTruthy();
  },
);
it("selects reverse ranges across leap day with the keyboard", async () => {
  const user = userEvent.setup(),
    change = vi.fn();
  render(
    <LumaProvider>
      <DatePicker
        mode="range"
        value={[new Date(2024, 2, 1, 15)]}
        onChange={change}
      />
    </LumaProvider>,
  );
  screen.getByRole("button", { pressed: true }).focus();
  await user.keyboard("{ArrowLeft}{ArrowLeft}{Enter}");
  expect(change).toHaveBeenCalledWith([
    new Date(2024, 1, 28),
    new Date(2024, 2, 1),
  ]);
  expect(document.activeElement?.textContent).toBe("28");
});

it.each(["Sage Light", "Rose Dark"] as const)(
  "previews range endpoints without committing across months in %s",
  async (theme) => {
    const user = userEvent.setup();
    const change = vi.fn();
    const calendar = (value: [] | [Date] | [Date, Date]) => (
      <LumaProvider theme={theme}>
        <DatePicker mode="range" value={value} onChange={change} />
      </LumaProvider>
    );
    const start = new Date(2024, 2, 1);
    const { rerender } = render(calendar([start]));
    const summary = screen.getByRole("group", { name: "Date range" });
    expect(summary.textContent).toContain("Start dateMar 1, 2024");
    expect(summary.textContent).toContain("End date");
    const third = screen.getByText("3");
    await user.hover(third);
    expect(summary.textContent).toContain("End dateMar 3, 2024");
    expect(screen.getByText("2").dataset.preview).toBe("inside");
    expect(screen.getByRole("status").textContent).toContain("3 days");
    expect(screen.getAllByRole("button", { pressed: true })).toHaveLength(1);
    await user.unhover(third);
    expect(summary.textContent).not.toContain("Mar 3");
    screen.getByRole("button", { pressed: true }).focus();
    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(summary.textContent).toContain("Start dateFeb 28, 2024");
    expect(summary.textContent).toContain("End dateMar 1, 2024");
    expect(screen.getByText("29").dataset.preview).toBe("inside");
    await user.hover(screen.getByText("23"));
    expect(summary.textContent).toContain("Feb 23, 2024");
    await user.unhover(screen.getByText("23"));
    expect(summary.textContent).toContain("Feb 28, 2024");
    expect(change).not.toHaveBeenCalled();
    await user.keyboard(" ");
    const ordered: [Date, Date] = [new Date(2024, 1, 28), start];
    expect(change).toHaveBeenCalledWith(ordered);
    rerender(calendar(ordered));
    expect(screen.getByText("29").dataset.range).toBe("inside");
    expect(screen.getByRole("status").textContent).toBe("3 days selected");
    await user.click(screen.getByRole("button", { name: "Clear range" }));
    expect(change).toHaveBeenLastCalledWith([]);
    rerender(calendar([]));
    expect(summary.textContent).not.toContain("2024");
    expect(screen.getByRole("status").textContent).toContain(
      "Choose a start date",
    );
  },
);

it("counts inclusive local dates across clock changes and a single-day range", () => {
  const change = vi.fn();
  const view = (start: Date, end: Date) => (
    <LumaProvider>
      <DatePicker mode="range" value={[start, end]} onChange={change} />
    </LumaProvider>
  );
  const { rerender } = render(
    view(new Date(2024, 2, 9), new Date(2024, 2, 11)),
  );
  expect(screen.getByRole("status").textContent).toBe("3 days selected");
  rerender(view(new Date(2024, 2, 10), new Date(2024, 2, 10)));
  expect(screen.getByRole("status").textContent).toBe("1 day selected");
  expect(screen.getAllByRole("button", { pressed: true })).toHaveLength(1);
});
