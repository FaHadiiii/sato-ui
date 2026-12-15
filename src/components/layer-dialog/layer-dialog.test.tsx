import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { Button } from "../button";
import { LayerDialog } from "./layer-dialog";

it("opens the wider dialog and closes from its close button", async () => {
  const user = userEvent.setup();
  render(<LayerDialog title="Project details" trigger={<Button>Open</Button>} />);
  await user.click(screen.getByRole("button", { name: "Open" }));
  expect(await screen.findByRole("dialog", { name: "Project details" })).toHaveClass("sm:max-w-2xl");
  await user.click(screen.getByRole("button", { name: "Close" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

it("blocks close controls and Escape while dismissal is disabled", async () => {
  const user = userEvent.setup();
  render(<LayerDialog title="Saving" defaultOpen dismissDisabled />);
  expect(await screen.findByRole("button", { name: "Close" })).toBeDisabled();
  await user.keyboard("{Escape}");
  expect(screen.getByRole("dialog", { name: "Saving" })).toBeInTheDocument();
});
