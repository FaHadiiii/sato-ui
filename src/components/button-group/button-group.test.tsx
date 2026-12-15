import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { Button } from "../button";
import { DropdownMenu, DropdownMenuItem } from "../dropdown-menu";
import { ButtonGroup } from "./button-group";

it("renders ButtonGroup with its expected semantics", () => {
  render(<ButtonGroup aria-label="Actions"><button>Save</button></ButtonGroup>);
  expect(screen.getByRole("group", { name: "Actions" })).toContainElement(screen.getByRole("button", { name: "Save" }));
});

it("joins a primary action with an independently keyboard-accessible menu", async () => {
  const user = userEvent.setup();
  const publish = vi.fn();
  const saveDraft = vi.fn();
  render(
    <ButtonGroup aria-label="Publish project">
      <Button onClick={publish}>Publish</Button>
      <DropdownMenu trigger={<Button size="icon" aria-label="More publishing options">⌄</Button>}>
        <DropdownMenuItem onClick={saveDraft}>Save as draft</DropdownMenuItem>
      </DropdownMenu>
    </ButtonGroup>,
  );

  await user.tab();
  await user.keyboard("{Enter}");
  expect(publish).toHaveBeenCalledOnce();

  await user.tab();
  expect(screen.getByRole("button", { name: "More publishing options" })).toHaveFocus();
  await user.keyboard("{ArrowDown}");
  expect(await screen.findByRole("menuitem", { name: "Save as draft" })).toHaveFocus();
  await user.keyboard("{Enter}");
  expect(saveDraft).toHaveBeenCalledOnce();
});
