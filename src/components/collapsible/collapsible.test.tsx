import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import userEvent from "@testing-library/user-event";
import { Collapsible } from "./collapsible";

it("expands on keyboard activation and leaves a disabled trigger unavailable", async () => {
  const user = userEvent.setup();
  render(<><Collapsible trigger="Details">More detail</Collapsible><Collapsible disabled trigger="Locked">Hidden</Collapsible></>);
  const trigger = screen.getByRole("button", { name: "Details" });
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  await user.tab();
  await user.keyboard("{Enter}");
  expect(trigger).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByText("More detail")).toBeVisible();
  expect(screen.getByRole("button", { name: "Locked" })).toBeDisabled();
});
