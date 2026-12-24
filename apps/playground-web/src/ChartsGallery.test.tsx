// @vitest-environment jsdom
import { afterEach, describe, it, expect, vi } from "vitest";
import {
  render,
  screen,
  cleanup,
  fireEvent,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LumaProvider, PieChart, StackedBarChart } from "@luma/web";

import { ChartsGallery, chartTitles } from "./ChartsGallery";
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
describe.each(["Sage Light", "Rose Dark"] as const)("%s charts", (theme) => {
  function setup() {
    render(
      <LumaProvider theme={theme}>
        <ChartsGallery />
      </LumaProvider>,
    );
    return userEvent.setup();
  }
  it.each([
    [
      "Completed tasks",
      "18 of 73 tasks · Thu",
      "Mon 6 tasks",
      "Fri 14 tasks",
      "Sun 4 tasks",
    ],
    [
      "Work by team",
      "35 of 73 tasks · Design",
      "Engineering 26 tasks",
      "Research 12 tasks",
      "Research 12 tasks",
    ],
  ])(
    "previews, pins and keyboard selects %s",
    async (label, initial, first, second, end) => {
      const user = setup();
      const region = within(screen.getByRole("group", { name: label }));
      const readout = region.getByRole("status");
      expect(readout.textContent).toBe(initial);
      const bar = region.getByRole("button", { name: first });
      const another = region.getByRole("button", { name: second });
      await user.hover(bar);
      expect(readout.textContent).toContain(first.split(" ")[0]);
      await user.unhover(bar);
      expect(readout.textContent).toBe(initial);
      await user.click(bar);
      await user.hover(another);
      expect(readout.textContent).toContain(second.split(" ")[0]);
      await user.unhover(another);
      expect(readout.textContent).toContain(first.split(" ")[0]);
      expect(bar.getAttribute("aria-pressed")).toBe("true");
      await user.keyboard("{End}");
      expect(document.activeElement).toBe(
        region.getByRole("button", { name: end }),
      );
      await user.keyboard("{Home}{ArrowRight}");
      expect(document.activeElement).toBe(region.getAllByRole("button")[1]);
      expect(document.activeElement?.getAttribute("aria-pressed")).toBe("true");
    },
  );
  it("pairs each search target with one chart card under Charts", () => {
    setup();
    const area = screen
      .getByRole("heading", { name: "Charts" })
      .closest("section")!;
    expect(area.querySelectorAll(".lu-card")).toHaveLength(5);
    expect(
      Array.from(
        area.querySelectorAll(".inspect-title"),
        (el) => el.textContent,
      ),
    ).toEqual(chartTitles);
  });
  it.each([390, 1280])(
    "keeps titles at the card inset and centers only plots at %i px",
    (width) => {
      vi.stubGlobal("innerWidth", width);
      try {
        setup();
        for (const title of [
          "Completed tasks",
          "Work by team",
          "Tasks by day and team",
          "Task share by team",
        ]) {
          const label = screen.getByText(title);
          const card = label.closest<HTMLElement>(".lu-card")!;
          expect(card.firstElementChild).toBe(label);
          expect(card.style.padding).toBe("24px");
          expect(card.style.justifyContent).not.toBe("center");
          expect(
            (label.nextElementSibling as HTMLElement).style.justifyContent,
          ).toBe("center");
        }
      } finally {
        vi.unstubAllGlobals();
      }
    },
  );
  it("matches the weekly and team totals and navigates a stack in two dimensions", async () => {
    const user = setup();
    const plot = within(
      screen.getByRole("group", { name: "Tasks by day and team" }),
    );
    const fills = (selector: string) =>
      Array.from(
        document.querySelectorAll<HTMLElement>(selector),
        (el) => el.style.background,
      );
    const legend = fills(".lu-stack-key i");
    expect(legend).toHaveLength(3);
    expect(legend).toEqual(fills(".lu-pie-list i"));
    expect(
      plot.getAllByRole("button").map((b) => b.style.backgroundColor),
    ).toEqual(Array(7).fill(legend).flat());
    const values = plot
      .getAllByRole("button")
      .map((b) => Number(b.getAttribute("aria-label")?.split(" ")[2]));
    expect(values).toHaveLength(21);
    const sum = (items: number[]) => items.reduce((a, b) => a + b, 0);
    expect(
      [0, 1, 2].map((i) => sum(values.filter((_, j) => j % 3 === i))),
    ).toEqual([35, 26, 12]);
    expect(
      Array.from({ length: 7 }, (_, i) => sum(values.slice(i * 3, i * 3 + 3))),
    ).toEqual([6, 13, 10, 18, 14, 8, 4]);
    const mon = plot.getByRole("button", { name: "Mon Engineering 2 tasks" });
    const tue = plot.getByRole("button", { name: "Tue Research 2 tasks" });
    await user.click(mon);
    await user.hover(tue);
    expect(plot.getByRole("status").textContent).toBe(
      "Tue · Research · 2 of 13 tasks",
    );
    await user.unhover(tue);
    expect(plot.getByRole("status").textContent).toBe(
      "Mon · Engineering · 2 of 6 tasks",
    );
    await user.keyboard("{ArrowRight}{ArrowUp}");
    expect(document.activeElement).toBe(tue);
    expect(tue.getAttribute("aria-pressed")).toBe("true");
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(plot.getAllByRole("button")[20]);
    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(plot.getAllByRole("button")[0]);
  });
  it("pins a slice on click and previews via the pie and keyboard legend", async () => {
    const user = setup();
    const group = screen.getByRole("group", { name: "Task share by team" });
    const legend = within(group);
    const slices = group.querySelectorAll("path");
    expect(slices).toHaveLength(3);
    const status = legend.getByRole("status");
    await user.click(slices[1]);
    await user.hover(slices[2]);
    expect(status.textContent).toBe("Research · 12 of 73 tasks");
    await user.unhover(slices[2]);
    expect(status.textContent).toBe("Engineering · 26 of 73 tasks");
    await user.keyboard("{ArrowRight}");
    expect(legend.getAllByRole("button")[2].getAttribute("aria-pressed")).toBe(
      "true",
    );
    await user.keyboard("{Home}");
    expect(status.textContent).toBe("Design · 35 of 73 tasks");
    await user.click(legend.getAllByRole("button")[2]);
    expect(status.textContent).toBe("Research · 12 of 73 tasks");
  });
  it("handles empty series, one nonzero slice and invalid stacks", () => {
    const props = {
      label: "Tasks",
      unit: "tasks",
      selected: 0,
      onSelect: vi.fn(),
    };
    const { container } = render(
      <LumaProvider theme={theme}>
        <PieChart {...props} data={[{ label: "Only", value: 10 }]} />
        <PieChart {...props} data={[{ label: "None", value: 0 }]} />
        <StackedBarChart
          {...props}
          series={["A", "B"]}
          data={[{ label: "Today", values: [4] }]}
        />
      </LumaProvider>,
    );
    expect(container.querySelector("circle")).toBeTruthy();
    expect(screen.getByText("No data")).toBeTruthy();
    expect(screen.getByText(/one nonnegative value/)).toBeTruthy();
  });
  it("compares adjacent periods and restores a pinned visit after pointer preview", async () => {
    const user = setup();
    for (const [label, total, max, first] of [
      ["7 days", "6,792", "6", "863"],
      ["30 days", "32,738", "29", "1,204"],
      ["90 days", "83,789", "89", "1,033"],
    ]) {
      await user.click(screen.getByRole("button", { name: label }));
      expect(screen.getByText(total)).toBeTruthy();
      expect(screen.getByText(new RegExp("vs previous " + label))).toBeTruthy();
      const slider = screen.getByRole("slider", {
        name: "Daily visits",
      });
      expect(slider.getAttribute("aria-valuenow")).toBe(max);
      const plot = document.querySelector<HTMLElement>(".lu-plot")!;
      vi.spyOn(plot, "getBoundingClientRect").mockReturnValue(
        new DOMRect(0, 0, 500, 300),
      );
      const readout = within(
        screen.getByRole("group", { name: "Daily visits" }),
      ).getByRole("status");
      fireEvent.pointerMove(plot, { clientX: 0 });
      expect(readout.textContent).toContain(first + " visits");
      fireEvent.pointerLeave(plot);
      expect(readout.textContent).toContain("1,168 visits");
      expect(slider).toBe(plot);
      expect(
        plot.closest(".lu-trend")?.querySelector("input[type=range]"),
      ).toBeNull();
      fireEvent.pointerDown(plot, {
        clientX: 250,
        button: 0,
        pointerType: "touch",
      });
      fireEvent.pointerUp(plot, {
        clientX: 0,
        button: 0,
        pointerType: "touch",
      });
      fireEvent.pointerMove(plot, { clientX: 500 });
      expect(readout.textContent).toContain("1,168 visits");
      fireEvent.pointerLeave(plot);
      expect(readout.textContent).toContain(first + " visits");
      slider.focus();
      await user.keyboard("{ArrowRight}");
      expect(slider.getAttribute("aria-valuenow")).toBe("1");
      await user.keyboard("{End}");
      expect(slider.getAttribute("aria-valuenow")).toBe(max);
      expect(slider.getAttribute("aria-valuetext")).toBe(readout.textContent);
    }
  });
  it("opens each chart guide with an independent live example and typed props", async () => {
    const user = setup();
    for (const name of chartTitles) {
      const trigger = screen.getByRole("button", { name });
      await user.click(trigger);
      const pane = within(
        screen.getByRole("region", { name: name + " details" }),
      );
      expect(pane.getByText("Live preview")).toBeTruthy();
      expect(pane.getByText("(index: number) => void")).toBeTruthy();
      expect(pane.getByLabelText("Copy code")).toBeTruthy();
      await user.keyboard("{Escape}");
      expect(document.activeElement).toBe(trigger);
    }
  });
});
