import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Field } from "./field";
import { Input } from "../input";

describe("Field", () => {
  it("connects label, description and error to the control", () => {
    render(
      <Field label="Email" description="We never share it" error="Email is required">
        <Input />
      </Field>,
    );

    const input = screen.getByLabelText("Email");
    const description = screen.getByText("We never share it");
    const error = screen.getByText("Email is required");

    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-describedby", `${description.id} ${error.id}`);
  });

  it("preserves an explicit id and aria-describedby", () => {
    render(
      <Field htmlFor="custom" label="Name">
        <Input id="custom" aria-describedby="extra" />
      </Field>,
    );

    expect(screen.getByLabelText("Name")).toHaveAttribute("aria-describedby", "extra");
  });
});
