import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { SkeletonLine } from "./skeleton-line";

it("renders SkeletonLine with its expected semantics", () => {
  render(<SkeletonLine data-testid="skeleton" size="lg" />);
  expect(screen.getByTestId("skeleton")).toHaveClass("h-4");
  expect(screen.getByTestId("skeleton")).toHaveAttribute("aria-hidden", "true");
});
