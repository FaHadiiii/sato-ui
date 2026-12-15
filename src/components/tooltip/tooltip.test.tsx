import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RiAddLine } from "@remixicon/react";
import { expect, it } from "vitest";
import { Button } from "../button";
import { Tooltip, TooltipProvider } from "./tooltip";

it("shows content from a keyboard-accessible trigger", async () => {
  const user = userEvent.setup();
  render(<TooltipProvider delay={0}><Tooltip trigger={<Button>Open</Button>}>Settings</Tooltip></TooltipProvider>);
  await user.tab();

  expect(await screen.findByRole("tooltip")).toHaveTextContent("Settings");
  expect(screen.getByRole("button", { name: "Open" })).toHaveAccessibleDescription("Settings");
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
});

it("opens when hovering the icon button used in the playground", async () => {
  const user = userEvent.setup();
  render(
    <TooltipProvider delay={0}>
      <Tooltip trigger={<Button variant="secondary" size="icon" aria-label="Add project"><RiAddLine aria-hidden="true" /></Button>}>
        Create a new project
      </Tooltip>
    </TooltipProvider>,
  );

  const trigger = screen.getByRole("button", { name: "Add project" });
  await user.hover(trigger.querySelector("svg")!);
  const tooltip = await screen.findByRole("tooltip");
  expect(tooltip).toHaveTextContent("Create a new project");
  expect(tooltip.querySelector('[aria-hidden="true"][data-side]')).toHaveAttribute("data-side", tooltip.getAttribute("data-side"));
  expect(trigger).toHaveAccessibleDescription("Create a new project");
});
