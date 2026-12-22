import * as React from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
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

it("reports a clicked day once", async () => {
  const user = userEvent.setup();
  const onDateClick = vi.fn();
  render(<EventCalendar {...june} events={[]} onDateClick={onDateClick} />);
  const button = screen.getByRole("button", { name: "Wednesday, June 10, 2026" });
  await user.click(button);
  expect(onDateClick.mock.calls).toEqual([[at(10)]]);
  await user.click(button.closest("td")!);
  expect(onDateClick.mock.calls).toEqual([[at(10)], [at(10)]]);
});

it("does not report a day when an event is clicked", async () => {
  const onDateClick = vi.fn();
  const onEventClick = vi.fn();
  render(<EventCalendar {...june} events={[standup]} onDateClick={onDateClick} onEventClick={onEventClick} />);
  await userEvent.click(screen.getByRole("button", { name: /^Standup/ }));
  expect(onEventClick).toHaveBeenCalledOnce();
  expect(onDateClick).not.toHaveBeenCalled();
});

it("keeps days out of the tab order without a handler", () => {
  render(<EventCalendar {...june} events={[]} />);
  expect(screen.queryByRole("button", { name: "Wednesday, June 10, 2026" })).not.toBeInTheDocument();
});

it("moves between days with the keyboard", async () => {
  const user = userEvent.setup();
  const onDateClick = vi.fn();
  render(<EventCalendar {...june} events={[]} onDateClick={onDateClick} />);
  await user.click(screen.getByRole("button", { name: "Wednesday, June 10, 2026" }));
  onDateClick.mockClear();
  for (const [keys, date] of [
    ["{ArrowRight}", at(11)],
    ["{ArrowDown}", at(18)],
    ["{Home}", at(14)],
    ["{End}", at(20)],
    ["{PageDown}", new Date(2026, 6, 20)],
    ["{Shift>}{PageUp}{/Shift}", new Date(2025, 6, 20)],
  ] as const) {
    await user.keyboard(keys);
    const name = new Intl.DateTimeFormat("en-US", { dateStyle: "full" }).format(date);
    expect(screen.getByRole("button", { name })).toHaveFocus();
    expect(screen.getByRole("grid").querySelectorAll('button[tabindex="0"]')).toHaveLength(1);
  }
  await user.keyboard("{Enter}");
  expect(onDateClick.mock.calls).toEqual([[new Date(2025, 6, 20)]]);
});

it("keeps focus when crossing into another month", async () => {
  const user = userEvent.setup();
  const onMonthChange = vi.fn();
  render(<EventCalendar {...june} events={[]} onDateClick={() => {}} onMonthChange={onMonthChange} />);
  await user.click(screen.getByRole("button", { name: "Tuesday, June 30, 2026" }));
  await user.keyboard("{ArrowRight}");
  expect(onMonthChange).toHaveBeenCalledExactlyOnceWith(new Date(2026, 6, 1));
  expect(screen.getByRole("button", { name: "Wednesday, July 1, 2026" })).toHaveFocus();
});

const calls = (count: number) => Array.from({ length: count }, (_, index) => ({
  id: String(index), title: `Call ${index + 1}`, start: at(10, 9 + index),
}));

it("collects extra events behind a more button", async () => {
  render(<EventCalendar {...june} events={calls(5)} onEventClick={() => {}} />);
  expect(screen.getAllByRole("button", { name: /^Call/ })).toHaveLength(3);
  await userEvent.click(screen.getByRole("button", { name: /^\+2 more, .*June 10, 2026/ }));
  const dialog = await screen.findByRole("dialog", { name: "Wednesday, June 10, 2026" });
  expect(within(dialog).getAllByRole("button", { name: /^Call/ })).toHaveLength(5);
});

it("counts hidden multi-day events on every day they cover", () => {
  render(<EventCalendar {...june} maxEventsPerDay={1} events={[
    { id: "a", title: "A", start: at(8), end: at(11), allDay: true },
    { id: "b", title: "B", start: at(9), end: at(11), allDay: true },
  ]} />);
  expect(screen.getAllByRole("button", { name: /^\+1 more/ }).map((button) => button.getAttribute("aria-label")))
    .toEqual(["+1 more, Tuesday, June 9, 2026", "+1 more, Wednesday, June 10, 2026"]);
});

it("closes the popover and reports the chosen event once", async () => {
  const user = userEvent.setup();
  const onDateClick = vi.fn();
  const onEventClick = vi.fn();
  const events = calls(5);
  render(<EventCalendar {...june} events={events} onDateClick={onDateClick} onEventClick={onEventClick} />);
  await user.click(screen.getByRole("button", { name: /^\+2 more/ }));
  const dialog = await screen.findByRole("dialog");
  await user.click(within(dialog).getByRole("heading"));
  await user.click(within(dialog).getByRole("button", { name: /^Call 5/ }));
  expect(onEventClick).toHaveBeenCalledExactlyOnceWith(events[4]);
  expect(onDateClick).not.toHaveBeenCalled();
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
});

it.each([[0, 1], [NaN, 3], [Infinity, 5]])("turns a limit of %s into %s visible events", (limit, visible) => {
  render(<EventCalendar {...june} events={calls(5)} maxEventsPerDay={limit} onEventClick={() => {}} />);
  expect(screen.getAllByRole("button", { name: /^Call/ })).toHaveLength(visible);
});

it("switches views", async () => {
  const user = userEvent.setup();
  const onViewChange = vi.fn();
  const { unmount } = render(<EventCalendar {...june} events={[]} onViewChange={onViewChange} />);
  await user.click(screen.getByRole("button", { name: "List" }));
  expect(onViewChange).toHaveBeenCalledExactlyOnceWith("list");
  expect(screen.queryByRole("grid")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "List" })).toHaveAttribute("aria-pressed", "true");
  unmount();

  render(<EventCalendar {...june} events={[]} view="month" onViewChange={onViewChange} />);
  await user.click(screen.getByRole("button", { name: "List" }));
  expect(onViewChange).toHaveBeenCalledTimes(2);
  expect(screen.getByRole("grid")).toBeInTheDocument();
});

it("groups listed events by day within the month", () => {
  render(<EventCalendar {...june} defaultView="list" events={[
    standup,
    { id: "offsite", title: "Offsite", start: at(29), end: new Date(2026, 6, 4), allDay: true },
  ]} />);
  expect(screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent)).toEqual([
    "Wednesday, June 10, 2026", "Monday, June 29, 2026", "Tuesday, June 30, 2026",
  ]);
  const last = within(screen.getByRole("region", { name: "Tuesday, June 30, 2026" }));
  expect(last.getByText("Offsite")).toBeInTheDocument();
});

it("lists all-day events before timed ones", () => {
  render(<EventCalendar {...june} defaultView="list" events={[
    { id: "night", title: "Night shift", start: at(9, 22), end: at(10, 6) },
    { id: "holiday", title: "Holiday", start: at(10), allDay: true },
  ]} />);
  const items = within(screen.getByRole("region", { name: "Wednesday, June 10, 2026" })).getAllByRole("listitem");
  expect(items[0]).toHaveTextContent(/All day.*Holiday/);
  expect(items[1]).toHaveTextContent(/Night shift/);
});

it("labels each day of an event crossing midnight", () => {
  render(<EventCalendar {...june} defaultView="list" events={[
    { id: "launch", title: "Launch", start: at(10, 22), end: at(12, 1) },
  ]} />);
  const visible = (name: string) => screen.getByRole("region", { name }).querySelector('li [aria-hidden="true"]');
  expect(visible("Wednesday, June 10, 2026")).toHaveTextContent(/^10:00 PMLaunch$/);
  expect(visible("Thursday, June 11, 2026")).toHaveTextContent(/^All dayLaunch$/);
  expect(visible("Friday, June 12, 2026")).toHaveTextContent(/^– 1:00 AMLaunch$/);
});

it("explains an empty month", () => {
  const { rerender } = render(<EventCalendar {...june} defaultView="list" events={[]} />);
  expect(screen.getByText("No events this month")).toBeInTheDocument();
  rerender(<EventCalendar {...june} defaultView="list" events={[]} labels={{ empty: "Tiada acara" }} />);
  expect(screen.getByText("Tiada acara")).toBeInTheDocument();
});

it("reports a clicked event from the list", async () => {
  const onEventClick = vi.fn();
  render(<EventCalendar {...june} defaultView="list" events={[standup]} onEventClick={onEventClick} />);
  await userEvent.click(screen.getByRole("button", { name: /^Standup, / }));
  expect(onEventClick).toHaveBeenCalledExactlyOnceWith(standup);
});

it("shortens on-the-hour times in the month grid", () => {
  const events = [standup, { id: "sync", title: "Sync", start: at(11, 9, 30) }];
  const visible = (title: string) => screen.getByText(title).parentElement;
  const { rerender } = render(<EventCalendar {...june} events={events} />);
  expect(visible("Standup")).toHaveTextContent(/^9 AMStandup$/);
  expect(visible("Sync")).toHaveTextContent(/^9:30 AMSync$/);
  rerender(<EventCalendar {...june} locale="en-GB" events={events} />);
  expect(visible("Standup")).toHaveTextContent(/^09:00Standup$/);
});

it("moves focus to the day rather than an earlier more button", async () => {
  const user = userEvent.setup();
  render(<EventCalendar {...june} events={calls(5)} onDateClick={() => {}} />);
  await user.click(screen.getByRole("button", { name: "Thursday, June 18, 2026" }));
  await user.keyboard("{ArrowRight}");
  expect(screen.getByRole("button", { name: "Friday, June 19, 2026" })).toHaveFocus();
});

it("lists timed events by when they begin on that day", () => {
  render(<EventCalendar {...june} defaultView="list" events={[
    { id: "night", title: "Night shift", start: at(10, 22), end: at(11, 6) },
    { id: "early", title: "Early call", start: at(11, 5) },
    standup,
  ]} />);
  const titles = (name: string) => within(screen.getByRole("region", { name })).getAllByRole("listitem")
    .map((item) => item.querySelector(".truncate")?.textContent);
  expect(titles("Wednesday, June 10, 2026")).toEqual(["Standup", "Night shift"]);
  expect(titles("Thursday, June 11, 2026")).toEqual(["Night shift", "Early call"]);
});

it("shows only times for an event ending at midnight", () => {
  render(<EventCalendar {...june} defaultView="list" events={[{ id: "party", title: "Party", start: at(12, 22), end: at(13) }]} />);
  expect(screen.getByRole("listitem").querySelector('[aria-hidden="true"]')).toHaveTextContent(/^10:00 PM – 12:00 AMParty$/);
});

it("keeps its layers below the app's own", () => {
  render(<EventCalendar {...june} events={[]} data-testid="calendar" />);
  expect(screen.getByTestId("calendar")).toHaveClass("isolate");
});

it("waits for a controlled month before moving focus", async () => {
  const user = userEvent.setup();
  const props = { locale: "en-US", events: [], onDateClick: () => {} };
  const { rerender } = render(<EventCalendar {...props} month={at(1)} />);
  const start = screen.getByRole("button", { name: "Tuesday, June 30, 2026" });
  await user.click(start);
  await user.keyboard("{ArrowRight}");
  expect(start).toHaveFocus();
  rerender(<EventCalendar {...props} month={new Date(2026, 6, 1)} />);
  expect(screen.getByRole("button", { name: "Wednesday, July 1, 2026" })).toHaveFocus();
});

it("falls back to default text for undefined labels", () => {
  render(<EventCalendar {...june} events={calls(5)} labels={{ more: undefined, today: undefined }} />);
  expect(screen.getByRole("button", { name: /^\+2 more/ })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Today" })).toBeInTheDocument();
});

it("keeps focus on an event when an earlier one is added", () => {
  const props = { ...june, onEventClick: () => {} };
  const { rerender } = render(<EventCalendar {...props} events={[standup]} />);
  screen.getByRole("button", { name: /^Standup/ }).focus();
  rerender(<EventCalendar {...props} events={[{ id: "new", title: "New", start: at(8, 9) }, standup]} />);
  expect(screen.getByRole("button", { name: /^Standup/ })).toHaveFocus();
});

it("highlights events on hover only when they can be clicked", () => {
  const props = { ...june, events: [standup] };
  const { container, rerender } = render(<EventCalendar {...props} />);
  expect(container.querySelector("[data-calendar-item] .hover\\:bg-sato-tint")).toBeNull();
  rerender(<EventCalendar {...props} onEventClick={() => {}} />);
  expect(container.querySelector("[data-calendar-item] .hover\\:bg-sato-tint")).not.toBeNull();
});
