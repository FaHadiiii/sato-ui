import * as React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Input } from "./input";

describe("Input", () => {
  it("renders with base surface classes", () => {
    render(<Input placeholder="Search" />);

    expect(screen.getByPlaceholderText("Search")).toHaveClass("bg-sato-base");
  });

  it("styles invalid inputs", () => {
    render(<Input aria-invalid placeholder="Email" />);

    expect(screen.getByPlaceholderText("Email")).toHaveClass("aria-invalid:border-sato-danger");
  });

  it("forwards refs", () => {
    const ref = React.createRef<HTMLInputElement>();
    render(<Input ref={ref} />);

    expect(ref.current).toBeInstanceOf(HTMLInputElement);
  });
});
