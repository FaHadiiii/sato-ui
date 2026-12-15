import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { DatePicker } from "./date-picker";

it("selects a date via the keyboard and skips activation of unavailable dates", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<DatePicker locale="en-US" defaultMonth={new Date(2026, 5, 10)} min={new Date(2026, 5, 10)} onChange={onChange} />);
  await user.click(screen.getByRole("button", { name: "Wednesday, June 10, 2026" }));
  await user.keyboard("{ArrowLeft}{Enter}{ArrowRight}{ArrowRight}{Enter}");
  expect(onChange.mock.calls).toEqual([[new Date(2026, 5, 10)], [new Date(2026, 5, 11)]]);
});

it("selects a chronological range even when its end is picked first", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<DatePicker mode="range" locale="en-US" defaultMonth={new Date(2026, 5, 1)} onChange={onChange} />);
  await user.click(screen.getByRole("button", { name: "Friday, June 12, 2026" }));
  await user.click(screen.getByRole("button", { name: "Wednesday, June 10, 2026" }));
  expect(onChange).toHaveBeenLastCalledWith({ from: new Date(2026, 5, 10), to: new Date(2026, 5, 12) });
  const band = (name: string) => screen.getByRole("button", { name }).closest("td")?.querySelector(".bg-sato-accent-tint");
  expect(band("Wednesday, June 10, 2026")).toHaveClass("rounded-s-sato-control");
  expect(band("Thursday, June 11, 2026")).not.toHaveClass("rounded-s-sato-control", "rounded-e-sato-control");
  expect(band("Friday, June 12, 2026")).toHaveClass("rounded-e-sato-control");
});
