import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { CodeHighlighted } from "./code-highlighted";

it("keeps the source text intact and marks line numbers decorative", () => {
  const { container } = render(<CodeHighlighted language="javascript" code={'const x = "<script>";'} showLineNumbers />);
  expect(container.querySelector("code")?.textContent).toBe('const x = "<script>";');
  expect(container.querySelector("script")).toBeNull();
  expect(screen.getByText("1")).toHaveAttribute("aria-hidden", "true");
});
