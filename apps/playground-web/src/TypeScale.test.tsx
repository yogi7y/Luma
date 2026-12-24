// @vitest-environment jsdom
import { afterEach, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { LumaProvider } from "@luma/web";
import { TypeScale } from "./TypeScale";

afterEach(cleanup);

it.each(["Sage Light", "Rose Dark"] as const)(
  "shows all 17 desktop styles inline in %s",
  (theme) => {
    const { container } = render(
      <LumaProvider theme={theme}>
        <TypeScale />
      </LumaProvider>,
    );
    expect(container.querySelectorAll(".specText")).toHaveLength(17);
    expect(screen.getByRole("button").getAttribute("aria-label")).toBe(
      "View code for Type scale",
    );
    expect(screen.queryByRole("searchbox")).toBeNull();
    expect(screen.queryByText("Mobile")).toBeNull();
    expect(screen.getByText("Quarterly review").style.fontSize).toBe("36px");
    expect(screen.getByText("36 / 44")).toBeTruthy();
    expect(screen.getByText("INV-2026-0042")).toBeTruthy();
    expect(screen.getAllByText("-3.5%")).toHaveLength(4);
    expect(screen.getAllByText("-2%")).toHaveLength(3);
    expect(screen.getAllByText("0")).toHaveLength(10);
  },
);
