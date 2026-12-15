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
  expect(await screen.findByRole("dialog", { name: "Edit project" })).toHaveTextContent("Settings");
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
});
