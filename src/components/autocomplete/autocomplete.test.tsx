import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { Autocomplete } from "./autocomplete";
import { Field } from "../field";

it("filters suggestions while supporting free text and field error state", async () => {
  const user = userEvent.setup();
  const onSelect = vi.fn();
  render(<Field label="Language" error="Check language"><Autocomplete options={[{ value: "ts", label: "TypeScript" }, { value: "go", label: "Go" }]} onSelect={onSelect} /></Field>);
  const input = screen.getByRole("combobox", { name: "Language" });
  expect(input).toHaveAttribute("aria-invalid", "true");
  await user.type(input, "Type");
  await user.click(await screen.findByRole("option", { name: "TypeScript" }));
  expect(input).toHaveValue("TypeScript");
  expect(onSelect).toHaveBeenCalledWith({ value: "ts", label: "TypeScript" });
  await user.clear(input);
  await user.type(input, "Other");
  expect(input).toHaveValue("Other");
});

it("disables input when the control is locked", () => {
  render(<Autocomplete aria-label="Language" disabled options={[]} />);
  expect(screen.getByRole("combobox", { name: "Language" })).toBeDisabled();
});
