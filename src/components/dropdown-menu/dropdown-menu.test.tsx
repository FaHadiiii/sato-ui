import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { Button } from "../button";
import { DropdownMenu, DropdownMenuItem } from "./dropdown-menu";

it("activates an enabled item from the keyboard", async () => {
  const user = userEvent.setup();
  const action = vi.fn();
  render(<DropdownMenu trigger={<Button>Actions</Button>}>
    <DropdownMenuItem disabled>Disabled</DropdownMenuItem>
    <DropdownMenuItem onClick={action}>Rename</DropdownMenuItem>
  </DropdownMenu>);
  await user.tab();
  await user.keyboard("{ArrowDown}");
  expect(await screen.findByRole("menuitem", { name: "Disabled" })).toHaveAttribute("aria-disabled", "true");
  await user.keyboard("{End}{Enter}");
  expect(action).toHaveBeenCalledOnce();
});
