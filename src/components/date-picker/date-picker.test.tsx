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

it("styles a selected single date as a one-day band", async () => {
  const user = userEvent.setup();
  render(<DatePicker locale="en-US" defaultMonth={new Date(2026, 5, 1)} />);
  const button = screen.getByRole("button", { name: "Wednesday, June 10, 2026" });
  await user.click(button);

  const cell = button.closest("td");
  expect(cell).toHaveAttribute("aria-selected", "true");
  expect(cell?.querySelector(".bg-sato-accent-tint")).toHaveClass("rounded-s-sato-control", "rounded-e-sato-control");
});

it("joins adjacent selected dates in multiple mode and separates them after deselection", async () => {
  const user = userEvent.setup();
  render(<DatePicker mode="multiple" locale="en-US" defaultMonth={new Date(2026, 5, 1)}
    defaultSelected={[10, 11, 12].map((date) => new Date(2026, 5, date))} />);
  const first = screen.getByRole("button", { name: "Wednesday, June 10, 2026" });
  const middle = screen.getByRole("button", { name: "Thursday, June 11, 2026" });
  const last = screen.getByRole("button", { name: "Friday, June 12, 2026" });
  const band = (button: HTMLElement) => button.closest("td")?.querySelector(".bg-sato-accent-tint");

  expect(band(first)).toHaveClass("rounded-s-sato-control");
  expect(band(first)).not.toHaveClass("rounded-e-sato-control");
  expect(band(last)).toHaveClass("rounded-e-sato-control");

  await user.click(middle);
  expect(middle.closest("td")).toHaveAttribute("aria-selected", "false");
  expect(band(middle)).toBeNull();
  expect(band(first)).toHaveClass("rounded-s-sato-control", "rounded-e-sato-control");
  expect(band(last)).toHaveClass("rounded-s-sato-control", "rounded-e-sato-control");
});

it("jumps directly to a month and year within bounds without changing the selection", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<DatePicker locale="en-US" defaultSelected={new Date(2026, 5, 30)}
    min={new Date(2026, 5, 1)} max={new Date(2028, 1, 20)} onChange={onChange} />);
  await user.click(screen.getByRole("combobox", { name: "Year" }));
  await user.click(await screen.findByRole("option", { name: "2028" }));
  expect(screen.getByRole("combobox", { name: "Month" })).toHaveTextContent("Feb");
  await user.click(screen.getByRole("combobox", { name: "Month" }));
  expect(await screen.findByRole("option", { name: "Mar" })).toHaveAttribute("aria-disabled", "true");
  await user.click(screen.getByRole("option", { name: "Jan" }));
  expect(screen.getByRole("grid", { name: "January 2028" })).toBeInTheDocument();
  await user.click(screen.getByRole("combobox", { name: "Month" }));
  await user.click(await screen.findByRole("option", { name: "Feb" }));

  expect(screen.getByRole("grid", { name: "February 2028" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Sunday, February 20, 2028" })).toHaveAttribute("tabindex", "0");
  expect(screen.getByRole("button", { name: "Next month" })).toBeDisabled();
  expect(onChange).not.toHaveBeenCalled();
});

it("navigates two months with controlled dropdowns and keeps one keyboard tab stop", async () => {
  const user = userEvent.setup();
  const onMonthChange = vi.fn();
  const props = { numberOfMonths: 2, locale: "en-US", onMonthChange };
  const { rerender } = render(<DatePicker {...props} month={new Date(2026, 5, 1)} aria-label="Travel dates" />);
  expect(screen.getByRole("grid", { name: "Travel dates June 2026" })).toBeInTheDocument();
  expect(screen.getByRole("grid", { name: "Travel dates July 2026" })).toBeInTheDocument();
  expect(screen.getAllByRole("button", { name: "Wednesday, July 1, 2026" })).toHaveLength(1);

  await user.click(screen.getByRole("button", { name: "Tuesday, June 30, 2026" }));
  await user.keyboard("{ArrowRight}");
  expect(screen.getByRole("button", { name: "Wednesday, July 1, 2026" })).toHaveFocus();
  expect(onMonthChange).not.toHaveBeenCalled();

  await user.click(screen.getByRole("combobox", { name: "Year" }));
  await user.click(await screen.findByRole("option", { name: "2028" }));
  expect(onMonthChange).toHaveBeenLastCalledWith(new Date(2028, 5, 1));
  rerender(<DatePicker {...props} month={new Date(2028, 5, 1)} aria-label="Travel dates" />);
  expect(screen.getByRole("grid", { name: "Travel dates June 2028" })).toBeInTheDocument();
  expect(screen.getAllByRole("grid").flatMap((grid) =>
    [...grid.querySelectorAll('button[tabindex="0"]')])).toHaveLength(1);
});

it("limits multiple selections and lets users remove a selected date at the maximum", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<DatePicker locale="en-US" mode="multiple" maxSelected={1} onChange={onChange}
    defaultSelected={[new Date(2026, 5, 10)]} footer="Choose up to one day." />);
  const anotherDay = screen.getByRole("button", { name: "Thursday, June 11, 2026" });
  expect(anotherDay).toHaveAttribute("aria-disabled", "true");
  await user.click(anotherDay);
  expect(onChange).not.toHaveBeenCalled();

  await user.click(screen.getByRole("button", { name: "Wednesday, June 10, 2026" }));
  expect(onChange).toHaveBeenLastCalledWith([]);
  expect(screen.getByText("Choose up to one day.")).toBeInTheDocument();
});

it("limits range length in nights and rejects ranges that cross a disabled date", async () => {
  const user = userEvent.setup();
  const onChange = vi.fn();
  render(<DatePicker locale="en-US" mode="range" minNights={2} maxNights={4} excludeDisabled
    defaultSelected={{ from: new Date(2026, 5, 10) }}
    isDateDisabled={(date) => date.getDate() === 13} onChange={onChange} />);
  expect(screen.getByRole("button", { name: "Thursday, June 11, 2026" })).toHaveAttribute("aria-disabled", "true");
  expect(screen.getByRole("button", { name: "Monday, June 15, 2026" })).toHaveAttribute("aria-disabled", "true");
  await user.click(screen.getByRole("button", { name: "Sunday, June 14, 2026" }));
  expect(onChange).not.toHaveBeenCalled();

  await user.click(screen.getByRole("button", { name: "Friday, June 12, 2026" }));
  expect(onChange).toHaveBeenLastCalledWith({ from: new Date(2026, 5, 10), to: new Date(2026, 5, 12) });
});

it("marks days and names the mark", () => {
  render(<DatePicker locale="en-US" defaultMonth={new Date(2026, 5, 1)}
    dayMarker={(date) => (date.getDate() === 15 ? { content: <i data-testid="mark" />, label: "Payday" } : undefined)} />);
  const marked = screen.getByRole("button", { name: "Monday, June 15, 2026, Payday" });
  expect(marked.closest("td")).toContainElement(screen.getByTestId("mark"));
  expect(screen.getByRole("button", { name: "Tuesday, June 16, 2026" })).toBeInTheDocument();
});
