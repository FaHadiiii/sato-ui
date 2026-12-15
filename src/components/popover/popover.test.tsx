import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { Button } from "../button";
import { Popover } from "./popover";

it("shows content from a keyboard-accessible trigger", async () => {
  const user = userEvent.setup();
  render(<Popover title="Details" trigger={<Button>Open</Button>}>Settings</Popover>);
  await user.tab();
  await user.keyboard("{Enter}");
  expect(await screen.findByRole("dialog")).toHaveTextContent("Settings");
});
