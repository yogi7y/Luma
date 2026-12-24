// @vitest-environment jsdom
import { afterEach, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TypeScale } from "./TypeScale";

afterEach(cleanup);

it("shows desktop metrics and keeps the specimen across expansion and restores the samples on clear", async () => {
  const user = userEvent.setup();
  render(<TypeScale />);
  expect(screen.queryByText("Mobile")).toBeNull();
  expect(screen.getByText("Quarterly review").style.fontSize).toBe("36px");
  expect(screen.getByText("36 / 44")).toBeTruthy();
  expect(screen.getAllByText("-3.5%")).toHaveLength(2);
  expect(screen.getByText("-2%")).toBeTruthy();
  expect(screen.getAllByText("0")).toHaveLength(4);
  const input = screen.getByRole("searchbox", { name: "Preview custom text" });
  expect(input.getAttribute("maxlength")).toBe("100");
  await user.type(input, "<Test>");
  expect(screen.getAllByText("<Test>")).toHaveLength(7);
  const toggle = screen.getByRole("button", {
    name: "Show all styles",
    expanded: false,
  });
  await user.click(toggle);
  expect(screen.getAllByText("<Test>")).toHaveLength(17);
  expect(
    screen.getByRole("button", { name: "Show fewer styles", expanded: true }),
  ).toBe(toggle);
  await user.clear(input);
  expect(screen.getByText("INV-2026-0042")).toBeTruthy();
  await user.tab({ shift: true });
  await user.keyboard("{Enter}");
  expect(screen.queryByText("INV-2026-0042")).toBeNull();
  expect(screen.getByText("GET /projects/4821")).toBeTruthy();
});
