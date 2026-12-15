import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Checkbox } from "./checkbox";

describe("Checkbox", () => {
  it("toggles and reports changes", () => {
    const onCheckedChange = vi.fn();
    render(<Checkbox label="Auto scroll" onCheckedChange={onCheckedChange} />);

    const checkbox = screen.getByRole("checkbox", { name: "Auto scroll" });
    expect(checkbox).toHaveAttribute("aria-checked", "false");

    fireEvent.click(checkbox);

    expect(checkbox).toHaveAttribute("aria-checked", "true");
    expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
  });

  it("toggles when clicking its label", () => {
    render(<Checkbox label="Enable" />);

    fireEvent.click(screen.getByText("Enable"));

    expect(screen.getByRole("checkbox", { name: "Enable" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("ignores clicks when disabled", () => {
    const onCheckedChange = vi.fn();
    render(<Checkbox label="Locked" disabled onCheckedChange={onCheckedChange} />);

    fireEvent.click(screen.getByRole("checkbox", { name: "Locked" }));

    expect(onCheckedChange).not.toHaveBeenCalled();
  });
});
