import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Switch } from "./switch";

describe("Switch", () => {
  it("toggles and reports changes", () => {
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="Notifications" onCheckedChange={onCheckedChange} />);

    const control = screen.getByRole("switch", { name: "Notifications" });
    expect(control).toHaveAttribute("aria-checked", "false");

    fireEvent.click(control);

    expect(control).toHaveAttribute("aria-checked", "true");
    expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
  });

  it("respects defaultChecked", () => {
    render(<Switch aria-label="Auto scroll" defaultChecked />);

    expect(screen.getByRole("switch", { name: "Auto scroll" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("ignores clicks when disabled", () => {
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="Locked" disabled onCheckedChange={onCheckedChange} />);

    fireEvent.click(screen.getByRole("switch", { name: "Locked" }));

    expect(screen.getByRole("switch", { name: "Locked" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
    expect(onCheckedChange).not.toHaveBeenCalled();
  });
});
