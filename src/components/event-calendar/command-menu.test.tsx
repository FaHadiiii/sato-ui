import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { EventCalendar, type CalendarEvent, type EventCalendarProps } from "./index";

const at = (date: number, hour = 0, minute = 0, month = 5) => new Date(2026, month, date, hour, minute);
const events: CalendarEvent[] = [
  { id: "standup", title: "Standup", start: at(10, 9), end: at(10, 9, 30) },
  { id: "launch", title: "Launch", start: at(20, 9, 0, 8), end: at(20, 10, 0, 8) },
];

function show(props: Partial<EventCalendarProps> = {}) {
  render(<EventCalendar locale="en-US" defaultDate={at(1)} events={events} {...props} />);
  return userEvent.setup();
}
const trigger = () => screen.getByRole("button", { name: "Search calendar" });
const menu = () => screen.findByRole("dialog", { name: "Search calendar" });
const heading = () => screen.getByRole("heading", { level: 2, name: /2026/ });

it.each(["{Meta>}k{/Meta}", "{Control>}k{/Control}"])("opens with %s only from inside the calendar", async (keys) => {
  const outside = vi.fn();
  window.addEventListener("keydown", outside);
  const user = show();
  await user.keyboard(keys);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  screen.getByRole("button", { name: "Next" }).focus();
  outside.mockClear();
  await user.keyboard(keys);
  expect(await menu()).toBeInTheDocument();
  // The page's own shortcut must not open as well, even when pressed again inside the menu.
  await waitFor(() => expect(screen.getByRole("combobox", { name: "Search calendar" })).toHaveFocus());
  await user.keyboard(keys);
  expect(outside.mock.calls.filter(([event]) => event.key === "k")).toEqual([]);
  window.removeEventListener("keydown", outside);
});

it("offers only what the calendar can do", async () => {
  const user = show({ views: ["month", "list"] });
  await user.click(trigger());
  const names = within(await menu()).getAllByRole("option").map((option) => option.getAttribute("aria-label") ?? option.textContent);
  expect(names).toEqual(["Today", "MonthM", "ListL", "Launch · Sun, Sep 20, 2026", "Standup · Wed, Jun 10, 2026"]);
});

it("changes the view and gives focus back", async () => {
  const user = show();
  await user.click(trigger());
  await user.type(within(await menu()).getByRole("combobox"), "list");
  await user.keyboard("{Enter}");
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  expect(screen.getByRole("combobox", { name: "Calendar view" })).toHaveTextContent("List");
  await waitFor(() => expect(trigger()).toHaveFocus());
});

it("keeps focus in the calendar when the focused day is gone", async () => {
  const user = show({ onDateClick: () => {}, "aria-label": "Team" });
  screen.getByRole("button", { name: "Monday, June 1, 2026" }).focus();
  await user.keyboard("{Control>}k{/Control}");
  await user.type(within(await menu()).getByRole("combobox"), "list");
  await user.keyboard("{Enter}");
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  await waitFor(() => expect(document.activeElement).not.toBe(document.body));
  await user.keyboard("m");
  expect(screen.getByRole("grid")).toBeInTheDocument();
});

it("opens the form", async () => {
  const user = show({ onEventSave: () => {} });
  await user.click(trigger());
  await user.type(within(await menu()).getByRole("combobox"), "add");
  await user.keyboard("{Enter}");
  expect(await screen.findByRole("dialog", { name: "Add event" })).toBeInTheDocument();
  await waitFor(() => expect(screen.getByRole("textbox", { name: "Title" })).toHaveFocus());
});

it("finds an event in another month and shows its details", async () => {
  const onEventClick = vi.fn();
  const user = show({ eventDetails: true, onEventClick });
  await user.click(trigger());
  await user.type(within(await menu()).getByRole("combobox"), "laun");
  await user.keyboard("{Enter}");
  expect(heading()).toHaveTextContent("September 2026");
  const details = await screen.findByRole("dialog", { name: /Launch/ });
  expect(onEventClick).toHaveBeenCalledExactlyOnceWith(events[1]);
  await waitFor(() => expect(details).toContainElement(document.activeElement as HTMLElement));
  await user.keyboard("{Escape}");
  await waitFor(() => expect(trigger()).toHaveFocus());
});

it("goes to an event that cannot be opened", async () => {
  const user = show();
  await user.click(trigger());
  await user.type(within(await menu()).getByRole("combobox"), "laun");
  await user.keyboard("{Enter}");
  expect(heading()).toHaveTextContent("September 2026");
});

it("limits how many events are drawn but searches them all", async () => {
  const many = Array.from({ length: 300 }, (_, index) => ({ id: `${index}`, title: `Call ${index}`, start: at(1 + index, 9) }));
  const user = show({ events: many });
  await user.click(trigger());
  const list = within(await menu());
  expect(list.getAllByRole("option").length).toBeLessThanOrEqual(50);
  fireEvent.change(list.getByRole("combobox"), { target: { value: "Call 299" } });
  expect(await list.findByRole("option", { name: /^Call 299/ })).toBeInTheDocument();
});

it("is off without shortcuts and can be translated", async () => {
  const { rerender } = render(<EventCalendar locale="en-US" events={[]} shortcuts={false} />);
  expect(screen.queryByRole("button", { name: "Search calendar" })).not.toBeInTheDocument();
  rerender(<EventCalendar locale="en-US" events={[]} labels={{ commandMenu: { title: "Kalender durchsuchen" } }} />);
  expect(screen.getByRole("button", { name: "Kalender durchsuchen" })).toHaveAttribute("aria-keyshortcuts", "Meta+K Control+K");
});
