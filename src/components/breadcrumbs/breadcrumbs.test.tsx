import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Breadcrumbs } from "./breadcrumbs";
it("identifies the current page and links to ancestors", () => {
  render(<Breadcrumbs items={[{ label: "Projects", href: "/projects" }, { label: "Settings" }]} />);
  expect(screen.getByRole("link", { name: "Projects" })).toHaveAttribute("href", "/projects");
  expect(screen.getByText("Settings")).toHaveAttribute("aria-current", "page");
});
