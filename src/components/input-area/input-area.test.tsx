import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { InputArea } from "./input-area";

describe("InputArea", () => {
  it("renders a textarea with base surface classes", () => {
    render(<InputArea placeholder="Notes" />);

    const textarea = screen.getByPlaceholderText("Notes");
    expect(textarea.tagName).toBe("TEXTAREA");
    expect(textarea).toHaveClass("bg-sato-base");
  });

  it("styles invalid textareas", () => {
    render(<InputArea aria-invalid placeholder="Bio" />);

    expect(screen.getByPlaceholderText("Bio")).toHaveClass("aria-invalid:border-sato-danger");
  });
});
