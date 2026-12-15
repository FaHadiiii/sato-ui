import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Tabs } from "./tabs";

const items = [
  { value: "overview", label: "Overview" },
  { value: "settings", label: "Settings" },
  { value: "disabled", label: "Disabled", disabled: true },
];

describe("Tabs", () => {
  it("selects the first tab by default and switches on click", () => {
    const onValueChange = vi.fn();
    render(<Tabs tabs={items} onValueChange={onValueChange} aria-label="Sections" />);

    expect(screen.getByRole("tab", { name: "Overview" })).toHaveAttribute("aria-selected", "true");

    fireEvent.click(screen.getByRole("tab", { name: "Settings" }));

    expect(onValueChange).toHaveBeenCalledWith("settings");
    expect(screen.getByRole("tab", { name: "Settings" })).toHaveAttribute("aria-selected", "true");
  });

  it("supports controlled value", () => {
    const onValueChange = vi.fn();
    render(<Tabs tabs={items} value="settings" onValueChange={onValueChange} />);

    expect(screen.getByRole("tab", { name: "Settings" })).toHaveAttribute("aria-selected", "true");

    fireEvent.click(screen.getByRole("tab", { name: "Overview" }));

    expect(onValueChange).toHaveBeenCalledWith("overview");
  });

  it("does not activate disabled tabs", () => {
    const onValueChange = vi.fn();
    render(<Tabs tabs={items} onValueChange={onValueChange} />);

    fireEvent.click(screen.getByRole("tab", { name: "Disabled" }));

    expect(onValueChange).not.toHaveBeenCalled();
  });
});
