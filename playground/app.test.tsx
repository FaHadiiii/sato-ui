import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { App } from "./app";
import { componentGroups } from "./component-data";

afterEach(() => {
  window.history.replaceState(null, "", "#/playground");
  vi.restoreAllMocks();
});

it("links every component and opens its reference with a single live preview", async () => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  const user = userEvent.setup();
  render(<App />);
  const navigation = within(screen.getByRole("navigation", { name: "Playground navigation" }));
  for (const group of componentGroups) {
    for (const component of group.components) {
      expect(navigation.getByRole("link", { name: component.name })).toBeInTheDocument();
    }
  }
  await user.click(navigation.getByRole("link", { name: "Button" }));
  expect(await screen.findByRole("heading", { name: "Button", level: 1 })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Usage" })).toBeInTheDocument();
  expect(screen.getByRole("table", { name: "Parameters" })).toBeInTheDocument();
  expect(screen.getAllByRole("heading", { name: "Preview" })).toHaveLength(1);
  expect(screen.queryByRole("switch", { name: "Notifications" })).not.toBeInTheDocument();

  await user.click(navigation.getByRole("link", { name: "Sidebar" }));
  expect(await screen.findByRole("heading", { name: "Sidebar", level: 1 })).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Preview" })).not.toBeInTheDocument();
  await user.click(navigation.getByRole("link", { name: "Colors" }));
  expect(await screen.findByRole("heading", { name: "Colors", level: 1 })).toBeInTheDocument();
});
