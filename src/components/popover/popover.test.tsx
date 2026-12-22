import * as React from "react";
import { render, screen, waitFor } from "@testing-library/react";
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

it("opens without a trigger and returns focus where told", async () => {
  function Example() {
    const [open, setOpen] = React.useState(true);
    const anchor = React.useRef<HTMLButtonElement>(null);
    return <>
      <button ref={anchor}>Event</button>
      <Popover title="Details" open={open} onOpenChange={setOpen} anchor={anchor} finalFocus={anchor}>Settings</Popover>
    </>;
  }
  render(<Example />);
  expect(await screen.findByRole("dialog", { name: "Details" })).toHaveTextContent("Settings");
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(screen.getByRole("button", { name: "Event" })).toHaveFocus());
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});
