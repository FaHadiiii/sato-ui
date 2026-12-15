import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { Button } from "../button";
import { CommandPalette } from "./command-palette";

it("filters commands and runs the highlighted command on Enter", async () => {
  const user = userEvent.setup();
  const onSelect = vi.fn();
  render(<CommandPalette trigger={<Button>Commands</Button>} items={[
    { id: "one", label: "Rename project", onSelect },
    { id: "two", label: "Archive project", onSelect: vi.fn(), disabled: true },
  ]} />);
  await user.click(screen.getByRole("button", { name: "Commands" }));
  const search = await screen.findByRole("combobox");
  expect(search).toHaveFocus();
  await user.keyboard("rename");
  await user.keyboard("{Enter}");
  expect(onSelect).toHaveBeenCalledOnce();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

it("shows grouped results and keyboard hints, then restores focus on Escape", async () => {
  const user = userEvent.setup();
  render(<CommandPalette trigger={<Button>Commands</Button>} items={[
    { id: "one", label: "Create project", group: "Projects", onSelect: vi.fn() },
    { id: "two", label: "Open settings", group: "Preferences", keywords: ["configure"], onSelect: vi.fn() },
  ]} />);
  const trigger = screen.getByRole("button", { name: "Commands" });
  await user.click(trigger);
  expect(screen.getByRole("group", { name: "Projects" })).toBeInTheDocument();
  expect(screen.getByRole("dialog")).toHaveClass("bg-sato-layer-shell");
  expect(screen.getByRole("group", { name: "Projects" }).closest(".bg-sato-layer-panel")).not.toBeNull();
  expect(screen.getByText("Navigate")).toBeVisible();
  expect(screen.getByText("Navigate").closest(".bg-sato-layer-panel")).not.toBeNull();
  await user.keyboard("configure");
  expect(screen.getByRole("option", { name: "Open settings" })).toBeInTheDocument();
  expect(screen.queryByRole("group", { name: "Projects" })).not.toBeInTheDocument();
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
});
