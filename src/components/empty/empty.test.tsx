import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Empty } from "./empty";

it("renders Empty with its expected semantics", () => {
  render(<Empty heading="No projects" description="Create one to begin." />);
  expect(screen.getByRole("heading", { name: "No projects" })).toBeInTheDocument();
});
