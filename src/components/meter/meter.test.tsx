import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Meter } from "./meter";

it("exposes its label and numeric value", () => {
  render(<Meter label="Storage" value={3} max={6} customValue="3 GB" />);
  expect(screen.getByRole("meter", { name: "Storage" })).toHaveAttribute("aria-valuenow", "3");
  expect(screen.getByText("3 GB")).toBeVisible();
});
