// @vitest-environment jsdom
import { afterEach, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LumaProvider } from "@luma/web";
import { CollectionsGallery } from "./CollectionsGallery";
afterEach(cleanup);
for (const theme of ["Sage Light", "Rose Dark"] as const) {
  it("manages members in " + theme, async () => {
    const user = userEvent.setup();
    render(
      <LumaProvider theme={theme}>
        <CollectionsGallery />
      </LumaProvider>,
    );
    const table = within(
      screen.getByRole("table", { name: "Workspace members" }),
    );
    const sort = table.getByRole("button", { name: "Member" });
    sort.focus();
    await user.keyboard("{Enter}{Enter}");
    expect(table.getAllByRole("row")[1].textContent).toContain("Zoe");
    await user.click(table.getByLabelText("Select page"));
    await user.click(screen.getByText("Next"));
    expect(table.getByLabelText<HTMLInputElement>("Select page").checked).toBe(
      false,
    );
    await user.type(screen.getByRole("searchbox"), "Mira");
    await user.selectOptions(
      table.getByLabelText("Role for Mira Rao"),
      "Admin",
    );
    await user.selectOptions(
      screen.getByLabelText("Filter by status"),
      "Invited",
    );
    expect(screen.getByText("No matching members")).toBeTruthy();
    await user.selectOptions(
      screen.getByLabelText("Filter by status"),
      "All statuses",
    );
    expect(
      table.getByLabelText<HTMLSelectElement>("Role for Mira Rao").value,
    ).toBe("Admin");
  });
}
it("opens the inspector, sizes panels by keyboard and returns focus", async () => {
  const user = userEvent.setup();
  render(
    <LumaProvider>
      <CollectionsGallery />
    </LumaProvider>,
  );
  const trigger = screen.getByRole("button", {
    name: "Inspect ResizablePanels",
  });
  await user.click(trigger);
  const panel = within(
    screen.getByRole("region", { name: "ResizablePanels details" }),
  );
  const grip = panel.getByRole("separator", { name: "Resize documents" });
  grip.focus();
  await user.keyboard("{ArrowLeft}");
  expect(grip.getAttribute("aria-valuenow")).toBe("45");
  await user.keyboard("{End}{ArrowRight}");
  expect(grip.getAttribute("aria-valuenow")).toBe("80");
  await user.keyboard("{Escape}");
  expect(document.activeElement).toBe(trigger);
});
it("saves a stay and prevents duplicate local invitations", async () => {
  const user = userEvent.setup();
  const proto = HTMLDialogElement.prototype;
  const original = Object.getOwnPropertyDescriptors(proto);
  Object.assign(proto, {
    showModal(this: HTMLDialogElement) {
      this.open = true;
    },
    close(this: HTMLDialogElement) {
      this.open = false;
    },
  });
  try {
    render(
      <LumaProvider theme="Rose Dark">
        <CollectionsGallery />
      </LumaProvider>,
    );
    const save = screen.getByLabelText("Save Assagao, Goa");
    await user.click(save);
    expect(save.getAttribute("aria-pressed")).toBe("true");
    await user.click(screen.getByText("Assagao, Goa"));
    await user.click(screen.getByText("Remove from wishlist"));
    await user.click(screen.getByLabelText("Close"));
    expect(save.getAttribute("aria-pressed")).toBe("false");
    for (const email of ["ivy@example.com", "IVY@example.com"]) {
      await user.click(screen.getByText("Invite member"));
      await user.type(screen.getByLabelText("Email address"), email);
      await user.click(screen.getByText("Add invitation"));
    }
    expect(screen.getByText("ivy@example.com")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("already invited");
  } finally {
    cleanup();
    for (const key of ["showModal", "close"] as const) {
      if (original[key]) Object.defineProperty(proto, key, original[key]);
      else Reflect.deleteProperty(proto, key);
    }
  }
});
