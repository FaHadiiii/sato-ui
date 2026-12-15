import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Label } from "./label";

it("renders Label with its expected semantics", () => {
  render(<><Label htmlFor="name">Name</Label><input id="name" /></>);
  expect(screen.getByRole("textbox", { name: "Name" })).toBeInTheDocument();
});
