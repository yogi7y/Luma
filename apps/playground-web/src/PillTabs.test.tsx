// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Tabs } from "@luma/web";

const css = readFileSync(
  resolve(__dirname, "../../../packages/web/Tabs.css"),
  "utf8",
);
function Inbox() {
  const [value, set] = useState("All");
  return (
    <>
      <style>
        {css
          .replaceAll("var(--brand)", "rgb(20, 80, 40)")
          .replaceAll("var(--background-selected)", "rgb(220, 240, 230)")}
      </style>
      <Tabs
        label="Inbox"
        panelId="inbox"
        variant="pill"
        value={value}
        onChange={set}
        options={["All", "Unread", "Flagged"]}
      />
    </>
  );
}
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
it.each([false, true])(
  "keeps the pill fill and outline on each button during rapid switching (reduced motion %s)",
  (reduced) => {
    vi.stubGlobal("matchMedia", () => ({ matches: reduced }));
    render(<Inbox />);
    const [all, unread, flagged] = screen.getAllByRole("tab");
    function selected(button: HTMLElement) {
      expect(screen.getByRole("tab", { selected: true })).toBe(button);
      expect(document.querySelector(".lu-tab-indicator")).toBeNull();
      const style = getComputedStyle(button);
      expect(style.backgroundColor).toBe("rgb(220, 240, 230)");
      expect(style.borderColor).toBe("rgb(20, 80, 40)");
    }
    fireEvent.click(flagged);
    selected(flagged);
    fireEvent.click(unread);
    selected(unread);
    fireEvent.keyDown(unread, { key: "ArrowLeft" });
    selected(all);
    expect(document.activeElement).toBe(all);
    fireEvent.keyDown(all, { key: "End" });
    selected(flagged);
    expect(document.activeElement).toBe(flagged);
  },
);
it("enables matching border and fill transitions only with motion enabled", () => {
  const sheet = render(<style>{css}</style>).container.querySelector(
    "style",
  )!.sheet!;
  const media = Array.from(sheet.cssRules).find(
    (rule) =>
      rule instanceof CSSMediaRule &&
      rule.conditionText === "(prefers-reduced-motion: no-preference)",
  ) as CSSMediaRule;
  const rule = Array.from(media.cssRules).find(
    (rule) =>
      rule instanceof CSSStyleRule &&
      rule.selectorText.includes('data-variant="pill"'),
  ) as CSSStyleRule;
  const transition = rule.style.getPropertyValue("transition");
  expect(transition).toContain("background-color 160ms ease-out");
  expect(transition).toContain("border-color 160ms ease-out");
});
