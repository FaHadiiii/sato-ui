import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { EventCalendar } from "./index";

const at = (date: number, hour = 0, minute = 0) => new Date(2026, 5, date, hour, minute);
const june = { locale: "en-US", defaultMonth: at(1) };
const standup = { id: "standup", title: "Standup", start: at(10, 9), end: at(10, 9, 30), room: "Blue" };

afterEach(() => vi.restoreAllMocks());

it("shows the month's events and names them fully", async () => {
  const onEventClick = vi.fn();
  render(<EventCalendar {...june} events={[standup]} onEventClick={(event) => onEventClick(event, event.room)} />);
  expect(screen.getByRole("grid", { name: "June 2026" })).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: /^Standup, .*June 10, 2026/ }));
  expect(onEventClick.mock.calls).toEqual([[standup, "Blue"]]);
  expect(onEventClick.mock.calls[0][0]).toBe(standup);
});

it("renders events as text without a click handler", () => {
  render(<EventCalendar {...june} events={[standup]} />);
  expect(screen.queryByRole("button", { name: /Standup/ })).not.toBeInTheDocument();
  expect(screen.getByText("Standup")).toBeInTheDocument();
});

it("renders one bar per week for an event crossing weeks", () => {
  render(<EventCalendar {...june} onEventClick={() => {}}
    events={[{ id: "offsite", title: "Offsite", start: at(12), end: at(16), allDay: true }]} />);
  expect(screen.getAllByRole("button", { name: /^Offsite, .*June 12.*June 15, 2026/ })).toHaveLength(2);
});

it("renders repeated events that share an id", () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {});
  render(<EventCalendar {...june} onEventClick={() => {}}
    events={[standup, { ...standup, start: at(11, 9), end: at(11, 10) }, standup]} />);
  expect(screen.getAllByRole("button", { name: /^Standup/ })).toHaveLength(3);
  expect(error).not.toHaveBeenCalled();
});

it("moves between months and returns to today", async () => {
  const user = userEvent.setup();
  const onMonthChange = vi.fn();
  render(<EventCalendar {...june} events={[]} onMonthChange={onMonthChange} />);
  await user.click(screen.getByRole("button", { name: "Next month" }));
  expect(onMonthChange).toHaveBeenLastCalledWith(new Date(2026, 6, 1));
  expect(screen.getByRole("heading", { name: "July 2026" })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Previous month" }));
  expect(onMonthChange).toHaveBeenLastCalledWith(at(1));
  await user.click(screen.getByRole("button", { name: "Previous month" }));
  await user.click(screen.getByRole("button", { name: "Today" }));
  const now = new Date();
  expect(onMonthChange).toHaveBeenLastCalledWith(new Date(now.getFullYear(), now.getMonth(), 1));
});

it("keeps a controlled month until its prop changes", async () => {
  const onMonthChange = vi.fn();
  const props = { locale: "en-US", events: [], onMonthChange };
  const { rerender } = render(<EventCalendar {...props} month={at(20)} />);
  await userEvent.click(screen.getByRole("button", { name: "Next month" }));
  expect(onMonthChange).toHaveBeenCalledExactlyOnceWith(new Date(2026, 6, 1));
  expect(screen.getByRole("heading", { name: "June 2026" })).toBeInTheDocument();
  rerender(<EventCalendar {...props} month={new Date(2026, 6, 1)} />);
  expect(screen.getByRole("heading", { name: "July 2026" })).toBeInTheDocument();
});

it("marks today", () => {
  const { container } = render(<EventCalendar events={[]} locale="en-US" />);
  const today = container.querySelectorAll('[aria-current="date"]');
  expect(today).toHaveLength(1);
  expect(today[0]).toHaveTextContent(String(new Date().getDate()));
});

it("replaces event content without changing its name", () => {
  render(<EventCalendar {...june} events={[standup]} onEventClick={() => {}}
    renderEvent={(event, { view }) => `${event.room} room in ${view}`} />);
  expect(screen.getByRole("button", { name: /^Standup, .*June 10, 2026/ })).toHaveTextContent("Blue room in month");
});

it("forwards its ref and attributes", () => {
  const ref = React.createRef<HTMLDivElement>();
  render(<EventCalendar {...june} ref={ref} events={[]} className="max-w-xl" data-testid="calendar" aria-label="Team calendar" />);
  expect(screen.getByTestId("calendar")).toBe(ref.current);
  expect(ref.current).toHaveClass("max-w-xl");
  expect(screen.getByRole("grid", { name: "Team calendar" })).toBeInTheDocument();
});
