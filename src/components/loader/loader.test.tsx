import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Loader } from "./loader";

it("renders Loader with its expected semantics", () => {
  render(<Loader label="Saving" />);
  expect(screen.getByRole("status", { name: "Saving" })).toBeInTheDocument();
});
