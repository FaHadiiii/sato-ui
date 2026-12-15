import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { Sidebar, SidebarGroup, SidebarItem, SidebarTree } from "./sidebar";

it("marks the current destination and lets keyboard users collapse a group", async () => {
  const user = userEvent.setup();
  render(
    <Sidebar aria-label="Docs">
      <SidebarGroup label="Inputs" collapsible>
        <SidebarTree><li><SidebarItem active href="#/components/slider">Slider</SidebarItem></li></SidebarTree>
      </SidebarGroup>
    </Sidebar>,
  );
  expect(screen.getByRole("navigation", { name: "Docs" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Slider" })).toHaveAttribute("aria-current", "page");
  await user.tab();
  await user.keyboard("{Enter}");
  expect(screen.getByRole("button", { name: "Inputs" })).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryByRole("link", { name: "Slider" })).not.toBeInTheDocument();
});

it("peeks on hover and returns to the collapsed rail when the pointer leaves", async () => {
  const user = userEvent.setup();
  render(<Sidebar aria-label="Docs" collapsible peekable><SidebarItem href="#/playground">Playground</SidebarItem></Sidebar>);
  const sidebar = screen.getByRole("navigation", { name: "Docs" });
  const collapse = screen.getByRole("button", { name: "Collapse sidebar" });

  await user.click(collapse);
  expect(sidebar).toHaveAttribute("data-state", "collapsed");
  await user.unhover(collapse);
  await user.hover(sidebar);
  expect(sidebar).toHaveAttribute("data-state", "peeking");
  await user.unhover(sidebar);
  expect(sidebar).toHaveAttribute("data-state", "collapsed");

  await user.click(screen.getByRole("button", { name: "Expand sidebar" }));
  await user.unhover(sidebar);
  expect(sidebar).toHaveAttribute("data-state", "expanded");
});

it("reveals the collapsed navigation on keyboard focus", async () => {
  const user = userEvent.setup();
  render(<><Sidebar aria-label="Docs" collapsible peekable defaultOpen={false}>
    <SidebarItem href="#/playground">Playground</SidebarItem>
  </Sidebar><button>Outside</button></>);
  const sidebar = screen.getByRole("navigation", { name: "Docs" });

  await user.tab();
  expect(screen.getByRole("link", { name: "Playground" })).toHaveFocus();
  expect(sidebar).toHaveAttribute("data-state", "peeking");
  await user.tab();
  await user.tab();
  expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();
  expect(sidebar).toHaveAttribute("data-state", "collapsed");
});
