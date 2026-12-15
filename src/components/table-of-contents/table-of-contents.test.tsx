import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { TableOfContents } from "./table-of-contents";

it("renders nested anchors and identifies the active heading", () => {
  render(<TableOfContents activeId="setup" items={[{ id: "intro", label: "Intro", children: [{ id: "setup", label: "Setup" }] }]} />);
  expect(screen.getByRole("link", { name: "Setup" })).toHaveAttribute("aria-current", "location");
  expect(screen.getByRole("link", { name: "Setup" })).toHaveAttribute("href", "#setup");
});

it("collapses its list when collapsible and closed by default", () => {
  render(<TableOfContents collapsible defaultOpen={false} items={[{ id: "intro", label: "Intro" }]} />);
  const toggle = screen.getByRole("button", { name: "On this page" });
  expect(toggle).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryByRole("link", { name: "Intro" })).not.toBeInTheDocument();
  fireEvent.click(toggle);
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByRole("link", { name: "Intro" })).toBeVisible();
});
