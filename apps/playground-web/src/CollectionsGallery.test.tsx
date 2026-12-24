// @vitest-environment jsdom
import { afterEach, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LumaProvider } from "@luma/web";
import { CollectionsGallery } from "./CollectionsGallery";
afterEach(cleanup);
for (const theme of ["Sage Light", "Rose Dark"] as const) {
  function setup() {
    render(
      <LumaProvider theme={theme}>
        <CollectionsGallery />
      </LumaProvider>,
    );
    return userEvent.setup();
  }
  it("opens each heading and restores keyboard focus in " + theme, async () => {
    const user = setup();
    for (const name of [
      "Card",
      "List",
      "ListItem",
      "Avatar",
      "Accordion",
      "Divider",
      "Resizable panels",
      "Table",
      "DataTable",
      "Filters",
      "Pagination",
    ]) {
      const heading = screen.getByRole("heading", { name });
      const trigger = within(heading).getByRole("button", { name });
      trigger.focus();
      await user.keyboard("{Enter}");
      const panel = within(
        screen.getByRole("region", { name: name + " details" }),
      );
      for (const title of [
        "Purpose",
        "Usage",
        "Props",
        "Variants",
        "Example",
        "Live preview",
      ])
        expect(panel.getByText(title)).toBeTruthy();
      const catalog = within(panel.getByRole("list", { name: "Props" }));
      const rows = catalog.getAllByRole("listitem");
      for (const row of rows) {
        expect(within(row).getByText(/^(Required|Optional)/)).toBeTruthy();
        expect(within(row).getByRole("code").textContent).toBeTruthy();
      }
      function check(prop: string, type: string, status: string) {
        const row = within(catalog.getByText(prop).closest("li")!);
        expect(row.getByRole("code").textContent).toBe(type);
        expect(row.getByText(status)).toBeTruthy();
      }
      if (name === "DataTable") {
        check("pageSize", "number", "Optional · Default · 10");
        check("rowKey", "(row: T) => string", "Required");
        check("columns[].compare", "(a: T, b: T) => number", "Optional");
        check(
          "filters[].matches",
          "(row: T, value: string) => boolean",
          "Required",
        );
        check("selection.onChange", "(keys: string[]) => void", "Required");
      }
      if (name === "Resizable panels")
        check("initialSize", "number", "Optional · Default · 50");
      if (name === "Filters")
        check("onChange", "(value: T) => void", "Required");
      if (name === "Pagination")
        check("onChange", "(page: number) => void", "Required");
      expect(
        panel.getByRole("code", { name: "Example code" }).textContent,
      ).toContain(
        "<" +
          (name === "Filters" ? "Filter" : name.replace(" panels", "Panels")),
      );
      if (name === "Resizable panels") {
        const grip = panel.getByRole("separator", { name: "Resize panels" });
        grip.focus();
        await user.keyboard("{ArrowLeft}");
        expect(grip.getAttribute("aria-valuenow")).toBe("45");
        await user.keyboard("{End}{ArrowRight}");
        expect(grip.getAttribute("aria-valuenow")).toBe("80");
      }
      await user.keyboard("{Escape}");
      expect(document.activeElement).toBe(trigger);
    }
  });
  it(
    "keeps sorting, filtering, paging and selection independent in " + theme,
    async () => {
      const user = setup();
      const table = within(screen.getByRole("table", { name: "Shapes" }));
      table.getByRole("button", { name: "Shape" }).focus();
      await user.keyboard("{Enter}{Enter}");
      expect(table.getAllByRole("row")[1].textContent).toContain("Triangle");
      await user.click(table.getByLabelText("Select page"));
      await user.click(
        within(
          screen.getByRole("navigation", { name: "Shapes pages" }),
        ).getByText("Next"),
      );
      expect(
        table.getByLabelText<HTMLInputElement>("Select page").checked,
      ).toBe(false);
      await user.type(screen.getByRole("searchbox"), "tri");
      expect(
        table.getByLabelText<HTMLInputElement>("Select Triangle").checked,
      ).toBe(true);
      await user.selectOptions(
        screen.getByLabelText("Filter shapes"),
        "Curved",
      );
      expect(table.getByText("No matching shapes")).toBeTruthy();
      await user.selectOptions(
        screen.getByLabelText("Filter shapes"),
        "All edges",
      );
      expect(table.getByText("Triangle")).toBeTruthy();
      expect(screen.queryByRole("region", { name: /details$/ })).toBeNull();
    },
  );
  it("runs examples without opening details in " + theme, async () => {
    const user = setup();
    await user.click(screen.getByText("Show more"));
    expect(screen.getByText("Show less")).toBeTruthy();
    await user.click(screen.getByText("What is a polygon?"));
    expect(
      screen.getByText("What is a polygon?").getAttribute("aria-expanded"),
    ).toBe("true");
    await user.selectOptions(screen.getByLabelText("Edge type"), "Curved");
    expect(screen.getByText("Circle, Oval")).toBeTruthy();
    await user.click(
      within(screen.getByRole("navigation", { name: "Examples" })).getByText(
        "Next",
      ),
    );
    expect(screen.getByText("Example 2")).toBeTruthy();
    expect(screen.queryByRole("region", { name: /details$/ })).toBeNull();
  });
}
