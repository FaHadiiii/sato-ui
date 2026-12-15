import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { TableOfContents } from "./table-of-contents";

it("renders nested anchors and identifies the active heading", () => {
  render(<TableOfContents activeId="setup" items={[{ id: "intro", label: "Intro", children: [{ id: "setup", label: "Setup" }] }]} />);
  expect(screen.getByRole("link", { name: "Setup" })).toHaveAttribute("aria-current", "location");
  expect(screen.getByRole("link", { name: "Setup" })).toHaveAttribute("href", "#setup");
});
