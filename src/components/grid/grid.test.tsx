import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Grid } from "./grid";

it("renders Grid with its expected semantics", () => {
  render(<Grid columns="two" data-testid="grid">Content</Grid>);
  expect(screen.getByTestId("grid")).toHaveClass("sm:grid-cols-2");
});
