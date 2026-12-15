import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Link } from "./link";

it("renders Link with its expected semantics", () => {
  render(<Link href="/docs">Docs</Link>);
  expect(screen.getByRole("link", { name: "Docs" })).toHaveAttribute("href", "/docs");
});
