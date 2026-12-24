// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { LumaProvider } from "@luma/web";
import userEvent from "@testing-library/user-event";
import { Patterns } from "./Patterns";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  history.replaceState(null, "", "#patterns");
});
function navigate(path: string) {
  act(() => {
    history.replaceState(null, "", "#patterns" + path);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
}
it("keeps the daybreak artwork full bleed across breakpoints", () => {
  const css = readFileSync(resolve(__dirname, "Authentication.css"), "utf8");
  const rules = [
    ...css.matchAll(/\.daybreak svg:not\(\.lucide\)\s*\{([^}]+)\}/g),
  ].map((match) => match[1]);
  expect(rules[0]).toContain("width: 100%");
  expect(
    rules.every(
      (rule) => !rule.includes("width:") || rule.includes("width: 100%"),
    ),
  ).toBe(true);
  expect(css).toMatch(/\.daybreak\s*\{[^}]*overflow: hidden/);
});
for (const theme of ["Sage Light", "Rose Dark"] as const) {
  function mount(path = "") {
    navigate(path);
    render(
      <LumaProvider theme={theme}>
        <Patterns />
      </LumaProvider>,
    );
  }
  it(
    "opens full-page patterns from a single keyboard-accessible list in " +
      theme,
    async () => {
      const user = userEvent.setup();
      mount();
      const links = {
        Authentication: "Sign in",
        Loading: "Files",
        Empty: "No lists yet",
        Error: "Activity unavailable",
      };
      for (const [name, title] of Object.entries(links)) {
        const list = screen.getByRole("list", { name: "Patterns" });
        expect(within(list).getAllByRole("listitem")).toHaveLength(4);
        const link = within(list).getByRole("link", { name: new RegExp(name) });
        expect(link.getAttribute("href")).toBe(
          "#patterns/" + name.toLowerCase(),
        );
        expect(link.querySelectorAll("svg")).toHaveLength(
          name === "Authentication" ? 3 : 2,
        );
        expect(link.getAttribute("aria-description")).toBe(
          name === "Authentication" ? "Approved" : null,
        );
        link.focus();
        await user.keyboard("{Enter}");
        const heading = await screen.findByRole("heading", {
          level: 1,
          name: title,
        });
        expect(heading.tabIndex).toBe(-1);
        expect(heading.closest(".pattern-page")).toBeTruthy();
        expect(screen.queryByRole("link")).toBeNull();
        expect(
          document.querySelector(
            ".pattern-stage, .lu-card, .inspect-title, .lu-canvas, header",
          ),
        ).toBeNull();
        navigate("");
      }
    },
  );
  it("validates and discards demo credentials in " + theme, () => {
    vi.useFakeTimers();
    mount("/authentication");
    const email = screen.getByLabelText("Email") as HTMLInputElement;
    const password = screen.getByLabelText("Password") as HTMLInputElement;
    const submit = () =>
      fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    submit();
    expect(document.activeElement).toBe(email);
    expect(screen.getByText("Use at least 8 characters.")).toBeTruthy();
    fireEvent.change(email, { target: { value: "demo@example.com" } });
    fireEvent.change(password, { target: { value: "demo-only" } });
    fireEvent.click(screen.getByLabelText("Show password"));
    expect(password.type).toBe("text");
    fireEvent.click(screen.getByLabelText("Hide password"));
    expect(password.type).toBe("password");
    submit();
    expect(email.value + password.value).toBe("");
    expect(password.disabled).toBe(true);
    act(() => vi.advanceTimersByTime(1100));
    expect(document.activeElement?.textContent).toBe("You’re signed in");
    fireEvent.click(screen.getByText("Reset demo"));
    act(() => vi.advanceTimersByTime(32));
    expect(document.activeElement).toBe(screen.getByLabelText("Email"));
  });
  it("loads and refreshes files on a deep link in " + theme, () => {
    vi.useFakeTimers();
    mount("/loading");
    const heading = screen.getByRole("heading", { name: "Files" });
    expect(screen.getByText("Loading files…")).toBeTruthy();
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByText("Project brief")).toBeTruthy();
    fireEvent.click(screen.getByText("Reload files"));
    expect(screen.getByText("Loading files…")).toBeTruthy();
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByText("8 files loaded")).toBeTruthy();
    expect(heading.isConnected).toBe(true);
  });
  it("creates a list and recovers from a failed connection in " + theme, () => {
    vi.useFakeTimers();
    mount("/empty");
    fireEvent.click(screen.getByText("Create list"));
    expect(document.activeElement).toBe(screen.getByLabelText("List name"));
    fireEvent.keyDown(screen.getByLabelText("List name"), { key: "Escape" });
    act(() => vi.advanceTimersByTime(32));
    expect(document.activeElement).toBe(screen.getByText("Create list"));
    fireEvent.click(screen.getByText("Create list"));
    expect(screen.getByText("Save list").hasAttribute("disabled")).toBe(true);
    fireEvent.change(screen.getByLabelText("List name"), {
      target: { value: "Weekend plans" },
    });
    fireEvent.click(screen.getByText("Save list"));
    expect(screen.getByText("Weekend plans")).toBeTruthy();
    expect(screen.queryByText("Start over")).toBeNull();
    navigate("/error");
    expect(screen.queryByText("Weekend plans")).toBeNull();
    fireEvent.click(screen.getByText("Try again"));
    expect(screen.getByText("Refreshing activity…")).toBeTruthy();
    expect(screen.queryByText("Try again")).toBeNull();
    act(() => vi.advanceTimersByTime(1200));
    expect(screen.getByText("Activity updated")).toBeTruthy();
    expect(
      within(
        screen.getByRole("list", { name: "Recent activity" }),
      ).getAllByRole("listitem"),
    ).toHaveLength(8);
    expect(screen.queryByText("Simulate error")).toBeNull();
  });
}
