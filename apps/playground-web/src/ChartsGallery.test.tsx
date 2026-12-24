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
import { LumaProvider } from "@luma/web";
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
      }) as HTMLInputElement;
      expect(slider.value).toBe(max);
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
      fireEvent.click(plot, { clientX: 0 });
      fireEvent.pointerMove(plot, { clientX: 500 });
      expect(readout.textContent).toContain("1,168 visits");
      fireEvent.pointerLeave(plot);
      expect(readout.textContent).toContain(first + " visits");
      slider.focus();
      await user.keyboard("{ArrowRight}");
      expect(slider.value).toBe("1");
      await user.keyboard("{End}");
      expect(slider.value).toBe(max);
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
