import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Select } from "./select";

const options = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
];

describe("Select", () => {
  it("shows the placeholder and selects an option", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Select
        options={options}
        placeholder="Pick a fruit"
        onValueChange={onValueChange}
        aria-label="Fruit"
      />,
    );

    const trigger = screen.getByRole("combobox", { name: "Fruit" });
    expect(trigger).toHaveTextContent("Pick a fruit");

    await user.click(trigger);
    await user.click(await screen.findByRole("option", { name: "Banana" }));

    expect(onValueChange).toHaveBeenCalledWith("banana");
  });

  it("displays the selected label from defaultValue", () => {
    render(<Select options={options} defaultValue="apple" aria-label="Fruit" />);

    expect(screen.getByRole("combobox", { name: "Fruit" })).toHaveTextContent("Apple");
  });
});
