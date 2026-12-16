import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { Navbar, NavbarItem, NavbarLink, NavbarMenu } from "./index";

it("opens a panel from the keyboard and closes it when a destination is selected", async () => {
  const user = userEvent.setup();
  render(
    <Navbar aria-label="Site">
      <NavbarMenu label="Products">
        <NavbarLink href="#components" description="Reusable components">Components</NavbarLink>
      </NavbarMenu>
      <NavbarItem><NavbarLink href="#docs" active>Docs</NavbarLink></NavbarItem>
    </Navbar>,
  );

  const trigger = screen.getByRole("button", { name: "Products" });
  expect(screen.getByRole("link", { name: "Docs" })).toHaveAttribute("aria-current", "page");
  await user.tab();
  expect(trigger).toHaveFocus();
  await user.keyboard("{Enter}");
  expect(trigger).toHaveAttribute("aria-expanded", "true");
  const link = await screen.findByRole("link", { name: "Components" });
  expect(link).toHaveAccessibleDescription("Reusable components");
  await user.click(link);
  await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
});
