import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { Button } from "../button";
import { Dialog } from "./dialog";

it("opens, closes on Escape, and restores trigger focus", async () => {
  const user = userEvent.setup();
  render(<Dialog title="Edit project" trigger={<Button>Open</Button>}>Settings</Dialog>);
  const trigger = screen.getByRole("button", { name: "Open" });
  await user.click(trigger);
  const dialog = await screen.findByRole("dialog", { name: "Edit project" });
  expect(dialog).toHaveTextContent("Settings");
  expect(dialog).toHaveClass("bg-sato-layer-shell");
  expect(screen.getByText("Settings")).toHaveClass("bg-sato-layer-panel");
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
});
