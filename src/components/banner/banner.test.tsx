import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Banner } from "./banner";

it("renders Banner with its expected semantics", () => {
  render(<Banner tone="danger">Could not save</Banner>);
  expect(screen.getByRole("alert")).toHaveTextContent("Could not save");
});

it.each([
  ["neutral", "text-sato-ink-subtle"],
  ["info", "text-sato-info"],
  ["success", "text-sato-success"],
  ["warning", "text-sato-warning"],
  ["danger", "text-sato-danger"],
] as const)("adds a decorative status icon for the %s tone", (tone, color) => {
  const { container } = render(<Banner tone={tone}>Project status</Banner>);
  const icon = container.querySelector("svg");
  expect(icon).toHaveAttribute("aria-hidden", "true");
  expect(icon).toHaveClass(color);
});
