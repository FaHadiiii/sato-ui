import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Radio, RadioGroup } from "./radio";

describe("RadioGroup", () => {
  it("selects a value and reports changes", () => {
    const onValueChange = vi.fn();
    render(
      <RadioGroup defaultValue="auto" onValueChange={onValueChange}>
        <Radio value="auto" label="Auto" />
        <Radio value="light" label="Light" />
      </RadioGroup>,
    );

    expect(screen.getByRole("radio", { name: "Auto" })).toHaveAttribute("aria-checked", "true");

    fireEvent.click(screen.getByRole("radio", { name: "Light" }));

    expect(onValueChange).toHaveBeenCalledWith("light", expect.anything());
    expect(screen.getByRole("radio", { name: "Light" })).toHaveAttribute("aria-checked", "true");
  });

  it("toggles when clicking the label", () => {
    render(
      <RadioGroup defaultValue="auto">
        <Radio value="auto" label="Auto" />
        <Radio value="dark" label="Dark" />
      </RadioGroup>,
    );

    fireEvent.click(screen.getByText("Dark"));

    expect(screen.getByRole("radio", { name: "Dark" })).toHaveAttribute("aria-checked", "true");
  });
});
