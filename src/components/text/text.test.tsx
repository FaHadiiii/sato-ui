import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Text } from "./text";

it("renders Text with its expected semantics", () => {
  render(<Text as="h2" tone="strong">Overview</Text>);
  expect(screen.getByRole("heading", { level: 2 })).toHaveClass("text-sato-ink-strong");
});
