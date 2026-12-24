// @vitest-environment jsdom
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
    "links to each pattern and restores keyboard focus after inspection in " +
      theme,
    async () => {
      vi.stubGlobal("matchMedia", () =>
        Object.assign(new EventTarget(), { matches: true }),
      );
      const user = userEvent.setup();
      mount();
      for (const [name, count] of [
        ["Loading", 3],
        ["Empty", 4],
        ["Error", 4],
      ] as const) {
        const path = "/" + name.toLowerCase();
        const link = screen.getByRole("link", { name: new RegExp(name) });
        expect(link.getAttribute("href")).toBe("#patterns" + path);
        link.focus();
        await user.keyboard("{Enter}");
        await screen.findByRole("link", { name: "All patterns" });
        expect(
          screen
            .getByRole("link", { name: "All patterns" })
            .getAttribute("href"),
        ).toBe("#patterns");
        const trigger = screen.getByRole("button", { name });
        trigger.focus();
        await user.keyboard("{Enter}");
        const panel = screen.getByRole("region", { name: name + " details" });
        expect(panel.querySelectorAll("dt")).toHaveLength(count);
        expect(panel.querySelector("pre code")?.textContent).toContain(
          "ContentState",
        );
        expect(within(panel).getByLabelText("Copy code")).toBeTruthy();
        if (name === "Loading")
          expect(panel.textContent).toContain("Optional · Default 2");
        if (name === "Empty")
          expect(panel.textContent).toContain("Optional · Default undefined");
        if (name === "Error") expect(panel.textContent).toContain("() => void");
        await user.keyboard("{Escape}");
        expect(document.activeElement).toBe(trigger);
        await user.click(screen.getByRole("link", { name: "All patterns" }));
        await screen.findByRole("link", { name: /Loading/ });
      }
    },
  );
  it("loads files on a deep link and replays loading in " + theme, () => {
    vi.useFakeTimers();
    mount("/loading");
    expect(screen.getByText("Loading files…")).toBeTruthy();
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByText("Project brief")).toBeTruthy();
    fireEvent.click(screen.getByText("Reload files"));
    fireEvent.click(screen.getByText("Show files"));
    expect(screen.getByText("3 files loaded")).toBeTruthy();
  });
  it("creates a named list and recovers activity in " + theme, () => {
    vi.useFakeTimers();
    mount("/empty");
    fireEvent.click(screen.getByText("Create list"));
    expect(screen.getByText("Save list").hasAttribute("disabled")).toBe(true);
    fireEvent.change(screen.getByLabelText("List name"), {
      target: { value: "Weekend plans" },
    });
    fireEvent.click(screen.getByText("Save list"));
    expect(screen.getByText("Weekend plans")).toBeTruthy();
    navigate("/error");
    expect(screen.queryByText("Weekend plans")).toBeNull();
    fireEvent.click(screen.getByText("Try again"));
    expect(screen.getByText("Refreshing activity…")).toBeTruthy();
    expect(screen.queryByText("Try again")).toBeNull();
    act(() => vi.advanceTimersByTime(1200));
    expect(screen.getByText("Activity updated")).toBeTruthy();
    fireEvent.click(screen.getByText("Simulate error"));
    expect(screen.getByText("Try again")).toBeTruthy();
  });
}
