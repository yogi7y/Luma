// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Divider, LumaProvider, ResizablePanels, Row, Stack } from "@luma/web";
import { CollectionsGallery } from "./CollectionsGallery";
const css = readFileSync(
  resolve(__dirname, "../../../packages/web/Collections.css"),
  "utf8",
);
afterEach(cleanup);
for (const theme of ["Sage Light", "Rose Dark"] as const) {
  it(
    "rounds both divider orientations without shrinking narrow strokes in " +
      theme,
    () => {
      render(
        <LumaProvider theme={theme}>
          <style>{css}</style>
          <Stack style={{ width: 1040 }}>
            <Divider />
          </Stack>
          <Stack style={{ width: 96 }}>
            <Divider />
            <Row style={{ height: 32 }}>
              <Divider vertical />
            </Row>
          </Stack>
        </LumaProvider>,
      );
      const strokes = screen.getAllByRole("separator");
      expect(strokes).toHaveLength(3);
      for (const stroke of strokes) {
        const style = getComputedStyle(stroke);
        expect(
          style[
            stroke.getAttribute("aria-orientation") === "vertical"
              ? "width"
              : "height"
          ],
        ).toBe("1px");
        expect(parseFloat(style.borderRadius)).toBeGreaterThanOrEqual(0.5);
        expect(style.flexShrink).toBe("0");
      }
    },
  );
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
      "Table",
      "DataTable",
      "Filters",
      "Pagination",
    ]) {
      const label = name === "Pagination" ? "Paginated table" : name;
      const heading = screen.getByRole("heading", { name: label });
      const trigger = within(heading).getByRole("button", { name: label });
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

      if (name === "Filters")
        check("onChange", "(value: T) => void", "Required");
      if (name === "Pagination")
        check("onChange", "(page: number) => void", "Required");
      const code = within(
        panel.getByRole("group", { name: "Example" }),
      ).getByRole("code");
      const initial = code.textContent;
      expect(initial).toContain("<" + (name === "Filters" ? "Filter" : name));
      const choices = within(
        panel.getByRole("group", { name: "Variants" }),
      ).getAllByRole("button");
      await user.click(choices[1]);
      expect(code.textContent).not.toBe(initial);
      if (name === "Avatar") {
        for (const size of ["Small", "Medium", "Large"]) {
          await user.click(panel.getByRole("button", { name: size }));
          expect(panel.getByRole("img").getAttribute("data-size")).toBe(
            size.toLowerCase(),
          );
          expect(code.textContent).toContain(
            'size="' + size.toLowerCase() + '"',
          );
        }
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
      await user.click(screen.getByRole("button", { name: "Clear filters" }));
      expect(screen.getByRole<HTMLInputElement>("searchbox").value).toBe("");
      expect(
        table.getByLabelText<HTMLInputElement>("Select Triangle").checked,
      ).toBe(true);
      await user.click(screen.getByRole("button", { name: "Clear selection" }));
      expect(
        table.getByLabelText<HTMLInputElement>("Select Triangle").checked,
      ).toBe(false);
      expect(screen.queryByRole("region", { name: /details$/ })).toBeNull();
    },
  );
  it(
    "renders compact activity, links and keyboard-selectable rows in " + theme,
    async () => {
      const user = setup();
      expect(
        screen.queryByRole("heading", { name: "Resizable panels" }),
      ).toBeNull();
      expect(
        screen
          .getByRole("list", { name: "Recent activity" })
          .getAttribute("data-density"),
      ).toBe("compact");
      expect(
        screen.getByRole("link", { name: /Tables/ }).getAttribute("href"),
      ).toBe("#table");
      const select = screen.getByRole("checkbox", { name: "Design notes" });
      select.focus();
      await user.keyboard(" ");
      expect((select as HTMLInputElement).checked).toBe(true);
      await user.click(screen.getByText("Design notes"));
      expect((select as HTMLInputElement).checked).toBe(false);
    },
  );
  it("retains the public split panel keyboard API in " + theme, async () => {
    const user = userEvent.setup();
    render(
      <LumaProvider theme={theme}>
        <ResizablePanels first="Left" second="Right" label="Resize" />
      </LumaProvider>,
    );
    const grip = screen.getByRole("separator", { name: "Resize" });
    grip.focus();
    await user.keyboard("{ArrowLeft}");
    expect(grip.getAttribute("aria-valuenow")).toBe("45");
    await user.keyboard("{End}{ArrowRight}");
    expect(grip.getAttribute("aria-valuenow")).toBe("80");
  });
  it("runs examples without opening details in " + theme, async () => {
    const user = setup();
    await user.click(screen.getByText("Show more"));
    expect(screen.getByText("Show less")).toBeTruthy();
    await user.click(screen.getByText("What is a polygon?"));
    expect(
      screen.getByText("What is a polygon?").getAttribute("aria-expanded"),
    ).toBe("true");
    await user.selectOptions(screen.getByLabelText("Edge type"), "Curved");
    expect(screen.getByText("2 shapes")).toBeTruthy();
    expect(
      within(screen.getByRole("navigation", { name: "Filtered shapes" }))
        .getByText("Next")
        .closest("button")?.disabled,
    ).toBe(true);
    await user.click(
      within(screen.getByRole("navigation", { name: "Examples" })).getByText(
        "Next",
      ),
    );
    expect(
      within(screen.getByRole("navigation", { name: "Examples" })).getByText(
        "Page 2 of 3",
      ),
    ).toBeTruthy();
    expect(screen.queryByRole("region", { name: /details$/ })).toBeNull();
  });
}
