import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { Toolbar, ToolbarButton } from "./toolbar";

it("moves focus between buttons with the arrow keys", async () => {
  const user = userEvent.setup();
  render(<Toolbar aria-label="Formatting"><ToolbarButton>Bold</ToolbarButton><ToolbarButton>Italic</ToolbarButton></Toolbar>);
  await user.tab();
  expect(screen.getByRole("button", { name: "Bold" })).toHaveFocus();
  await user.keyboard("{ArrowRight}");
  expect(screen.getByRole("button", { name: "Italic" })).toHaveFocus();
});
