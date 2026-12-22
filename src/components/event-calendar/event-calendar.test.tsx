import * as React from "react";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { Field } from "../field";
import { EventCalendar, type CalendarEvent } from "./index";

const at = (date: number, hour = 0, minute = 0) => new Date(2026, 5, date, hour, minute);
const june = { locale: "en-US", defaultDate: at(1) };
const standup = { id: "standup", title: "Standup", start: at(10, 9), end: at(10, 9, 30), room: "Blue" };

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function chooseView(name: string) {
  await userEvent.click(screen.getByRole("combobox", { name: "Calendar view" }));
  await userEvent.click(await screen.findByRole("option", { name }));
}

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
  const onDateChange = vi.fn();
  render(<EventCalendar {...june} events={[]} onDateChange={onDateChange} />);
  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(onDateChange).toHaveBeenLastCalledWith(new Date(2026, 6, 1));
  expect(screen.getByRole("heading", { name: "July 2026" })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Previous" }));
  expect(onDateChange).toHaveBeenLastCalledWith(at(1));
  await user.click(screen.getByRole("button", { name: "Previous" }));
  await user.click(screen.getByRole("button", { name: "Today" }));
  const now = new Date();
  expect(onDateChange).toHaveBeenLastCalledWith(new Date(now.getFullYear(), now.getMonth(), now.getDate()));
});

it("keeps a controlled month until its prop changes", async () => {
  const onDateChange = vi.fn();
  const props = { locale: "en-US", events: [], onDateChange };
  const { rerender } = render(<EventCalendar {...props} date={at(1)} />);
  await userEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(onDateChange).toHaveBeenCalledExactlyOnceWith(new Date(2026, 6, 1));
  expect(screen.getByRole("heading", { name: "June 2026" })).toBeInTheDocument();
  rerender(<EventCalendar {...props} date={new Date(2026, 6, 1)} />);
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
  expect(onDateClick.mock.calls).toEqual([[at(10), { allDay: true }]]);
  await user.click(button.closest("td")!);
  expect(onDateClick.mock.calls).toEqual([[at(10), { allDay: true }], [at(10), { allDay: true }]]);
});

it("does not report a day when an event is clicked", async () => {
  const onDateClick = vi.fn();
  const onEventClick = vi.fn();
  render(<EventCalendar {...june} events={[standup]} onDateClick={onDateClick} onEventClick={onEventClick} />);
  await userEvent.click(screen.getByRole("button", { name: /^Standup/ }));
  expect(onEventClick).toHaveBeenCalledOnce();
  expect(onDateClick).not.toHaveBeenCalled();
});

it("selects days without a handler", async () => {
  const onDateChange = vi.fn();
  render(<EventCalendar {...june} events={[]} onDateChange={onDateChange} />);
  await userEvent.click(screen.getByRole("button", { name: "Friday, June 12, 2026" }));
  expect(onDateChange).toHaveBeenCalledExactlyOnceWith(at(12));
});

it("marks the selected day", async () => {
  render(<EventCalendar locale="en-US" defaultDate={at(10)} events={[]} />);
  const selected = () => screen.getAllByRole("gridcell", { selected: true }).map((cell) => cell.textContent);
  expect(selected()).toEqual(["10"]);
  await userEvent.click(screen.getByRole("button", { name: "Friday, June 12, 2026" }));
  expect(selected()).toEqual(["12"]);
});

it("moves with arrow keys without selecting", async () => {
  const user = userEvent.setup();
  const onDateChange = vi.fn();
  const onDateClick = vi.fn();
  render(<EventCalendar {...june} events={[]} onDateChange={onDateChange} onDateClick={onDateClick} />);
  screen.getByRole("button", { name: "Monday, June 1, 2026" }).focus();
  await user.keyboard("{ArrowRight}");
  expect(screen.getByRole("button", { name: "Tuesday, June 2, 2026" })).toHaveFocus();
  expect(onDateChange).not.toHaveBeenCalled();
  expect(onDateClick).not.toHaveBeenCalled();
});

it.each([
  [new Date(2026, 1, 1), 4],
  [new Date(2026, 5, 1), 5],
  [new Date(2026, 7, 1), 6],
])("shows only the weeks a month needs from %s", (date, weeks) => {
  render(<EventCalendar locale="en-US" defaultDate={date} events={[]} />);
  expect(screen.getAllByRole("row")).toHaveLength(weeks + 1);
});

it("fades events outside the month", () => {
  render(<EventCalendar {...june} events={[
    { id: "next", title: "Next month", start: new Date(2026, 6, 1, 9) },
    { id: "both", title: "Both months", start: at(30), end: new Date(2026, 6, 3), allDay: true },
  ]} />);
  const item = (title: string) => screen.getByText(title).closest("[data-calendar-item]");
  expect(item("Next month")).toHaveClass("opacity-60");
  expect(item("Both months")).not.toHaveClass("opacity-60");
});

it("colors every event as a chip", () => {
  render(<EventCalendar {...june} events={[{ ...standup, tone: "teal" }]} />);
  expect(screen.getByText("Standup").parentElement).toHaveClass("bg-sato-badge-teal-tint", "text-sato-badge-teal", "border");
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
  expect(onDateClick.mock.calls).toEqual([[new Date(2025, 6, 20), { allDay: true }]]);
});

it("keeps focus when crossing into another month", async () => {
  const user = userEvent.setup();
  const onDateChange = vi.fn();
  render(<EventCalendar locale="en-US" defaultDate={at(30)} events={[]} onDateClick={() => {}} onDateChange={onDateChange} />);
  await user.click(screen.getByRole("button", { name: "Tuesday, June 30, 2026" }));
  await user.keyboard("{ArrowRight}");
  expect(onDateChange).toHaveBeenCalledExactlyOnceWith(new Date(2026, 6, 1));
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
  const onViewChange = vi.fn();
  const { unmount } = render(<EventCalendar {...june} events={[]} onViewChange={onViewChange} />);
  await chooseView("List");
  expect(onViewChange).toHaveBeenCalledExactlyOnceWith("list");
  expect(screen.queryByRole("grid")).not.toBeInTheDocument();
  expect(screen.getByRole("combobox", { name: "Calendar view" })).toHaveTextContent("List");
  unmount();

  render(<EventCalendar {...june} events={[]} view="month" onViewChange={onViewChange} />);
  await chooseView("List");
  expect(onViewChange).toHaveBeenCalledTimes(2);
  expect(screen.getByRole("grid")).toBeInTheDocument();
});

it.each([
  ["month", new Date(2026, 6, 10)],
  ["list", new Date(2026, 6, 10)],
  ["week", at(17)],
  ["day", at(11)],
] as const)("moves by the visible unit in %s view", async (view, next) => {
  const user = userEvent.setup();
  const onDateChange = vi.fn();
  const onViewChange = vi.fn();
  render(<EventCalendar locale="en-US" events={[]} defaultDate={at(10, 15)} defaultView={view}
    onDateChange={onDateChange} onViewChange={onViewChange} />);
  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(onDateChange).toHaveBeenLastCalledWith(next);
  await user.click(screen.getByRole("button", { name: "Previous" }));
  expect(onDateChange).toHaveBeenLastCalledWith(at(10));
  await user.click(screen.getByRole("button", { name: "Today" }));
  const now = new Date();
  expect(onDateChange).toHaveBeenLastCalledWith(new Date(now.getFullYear(), now.getMonth(), now.getDate()));
  expect(onViewChange).not.toHaveBeenCalled();
});

it("uses the last day of a shorter month", async () => {
  const onDateChange = vi.fn();
  render(<EventCalendar events={[]} defaultDate={new Date(2026, 0, 31)} onDateChange={onDateChange} />);
  await userEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(onDateChange).toHaveBeenCalledExactlyOnceWith(new Date(2026, 1, 28));
});

it.each([
  ["month", at(10), /^June 2026$/, undefined],
  ["list", at(10), /^June 2026$/, undefined],
  ["week", at(30), /June.*July 2026/, /Jun 28\D+Jul 4, 2026/],
  ["day", at(10), /^June 10, 2026$/, /^Wednesday$/],
] as const)("titles the %s view", (view, date, title, detail) => {
  render(<EventCalendar locale="en-US" events={[]} defaultDate={date} defaultView={view} />);
  const heading = screen.getByRole("heading", { level: 2 });
  expect(heading).toHaveTextContent(title);
  if (detail) expect(heading.nextElementSibling).toHaveTextContent(detail);
  else expect(heading.nextElementSibling).toBeNull();
});

it("announces moves within a month", async () => {
  render(<EventCalendar {...june} events={[]} defaultView="day" />);
  const status = screen.getByRole("heading", { level: 2 }).closest('[aria-live="polite"]');
  expect(status).toHaveTextContent("June 1, 2026Monday");
  await userEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(status).toHaveTextContent("June 2, 2026Tuesday");
});

it("reports the visible range", () => {
  const onRangeChange = vi.fn();
  const props = { locale: "en-US", events: [], date: at(10), onRangeChange };
  const { rerender } = render(<EventCalendar {...props} view="month" />);
  rerender(<EventCalendar {...props} view="month" />);
  rerender(<EventCalendar {...props} view="week" />);
  rerender(<EventCalendar {...props} view="day" />);
  rerender(<EventCalendar {...props} view="list" />);
  expect(onRangeChange.mock.calls).toEqual([
    [{ start: new Date(2026, 4, 31), end: new Date(2026, 6, 5) }],
    [{ start: at(7), end: at(14) }],
    [{ start: at(10), end: at(11) }],
    [{ start: at(1), end: new Date(2026, 6, 1) }],
  ]);
});

it("does not loop when the range handler sets state", () => {
  const onRangeChange = vi.fn();
  function App() {
    const [range, setRange] = React.useState<{ start: Date }>();
    return <>
      <output>{range?.start.getDate()}</output>
      <EventCalendar {...june} events={[]} onRangeChange={(next) => { onRangeChange(); setRange({ ...next }); }} />
    </>;
  }
  render(<App />);
  expect(screen.getByText("31", { selector: "output" })).toBeInTheDocument();
  expect(onRangeChange).toHaveBeenCalledOnce();
});

it("limits the offered views", async () => {
  const { rerender } = render(<EventCalendar {...june} events={[]} views={["month", "week"]} />);
  await userEvent.click(screen.getByRole("combobox", { name: "Calendar view" }));
  expect(await screen.findAllByRole("option")).toHaveLength(2);
  expect(screen.getByRole("option", { name: "Month" })).toBeInTheDocument();
  expect(screen.getByRole("option", { name: "Week" })).toBeInTheDocument();
  rerender(<EventCalendar {...june} events={[]} views={["month"]} />);
  expect(screen.queryByRole("combobox", { name: "Calendar view" })).not.toBeInTheDocument();
});

it("still shows a view when the offered ones do not fit", () => {
  const { rerender } = render(<EventCalendar {...june} events={[]} views={[]} />);
  expect(screen.getByRole("grid")).toBeInTheDocument();
  rerender(<EventCalendar {...june} key="list" events={[]} defaultView="list" views={["month", "week"]} />);
  expect(screen.getByRole("grid")).toBeInTheDocument();
});

it("adds dates under the title only when they say more than the month", () => {
  const { rerender } = render(<EventCalendar {...june} events={[]} view="month" />);
  const heading = () => screen.getByRole("heading", { level: 2 }).parentElement;
  expect(heading()).toHaveTextContent(/^June 2026$/);
  rerender(<EventCalendar {...june} events={[]} view="list" />);
  expect(heading()).toHaveTextContent(/^June 2026$/);
  rerender(<EventCalendar {...june} events={[]} view="day" />);
  expect(heading()).toHaveTextContent(/^June 1, 2026Monday$/);
});

it("changes the view with keys", async () => {
  const user = userEvent.setup();
  const onViewChange = vi.fn();
  render(<EventCalendar {...june} events={[]} views={["month", "week", "list"]} onViewChange={onViewChange} onDateClick={() => {}} />);
  await user.keyboard("w");
  expect(onViewChange).not.toHaveBeenCalled();
  await user.click(screen.getByRole("button", { name: "Next" }));
  await user.keyboard("{Control>}w{/Control}d");
  expect(onViewChange).not.toHaveBeenCalled();
  await user.keyboard("w");
  expect(onViewChange).toHaveBeenLastCalledWith("week");
  await user.keyboard("L");
  expect(onViewChange).toHaveBeenLastCalledWith("list");
});

it("keeps keys working after the focused day is gone", async () => {
  const user = userEvent.setup();
  const onViewChange = vi.fn();
  render(<EventCalendar {...june} events={[]} onViewChange={onViewChange} onDateClick={() => {}} data-testid="calendar" />);
  await user.click(screen.getByRole("button", { name: "Friday, June 12, 2026" }));
  await user.keyboard("l");
  expect(screen.getByTestId("calendar")).toHaveFocus();
  await user.keyboard("m");
  expect(onViewChange.mock.calls).toEqual([["list"], ["month"]]);
});

it("leaves keys to text fields, other menus, and calendars without shortcuts", async () => {
  const user = userEvent.setup();
  const onViewChange = vi.fn();
  const props = { ...june, events: [], onViewChange, defaultView: "day" as const };
  const { rerender } = render(<EventCalendar {...props} actions={<input aria-label="Search" />} />);
  await user.type(screen.getByRole("textbox", { name: "Search" }), "wml");
  screen.getByRole("combobox", { name: "Month" }).focus();
  await user.keyboard("w");
  expect(onViewChange).not.toHaveBeenCalled();
  rerender(<EventCalendar {...props} shortcuts={false} />);
  screen.getByRole("button", { name: "Next" }).focus();
  await user.keyboard("w");
  expect(onViewChange).not.toHaveBeenCalled();
});

it.each(["Meta", "Control"])("changes the view with %s and a letter", async (modifier) => {
  const user = userEvent.setup();
  const onViewChange = vi.fn();
  render(<EventCalendar {...june} events={[]} onViewChange={onViewChange} />);
  await user.keyboard(`{${modifier}>}l{/${modifier}}`);
  expect(onViewChange).not.toHaveBeenCalled();
  screen.getByRole("button", { name: "Next" }).focus();
  await user.keyboard(`{${modifier}>}ldm{/${modifier}}`);
  expect(onViewChange.mock.calls).toEqual([["list"], ["day"], ["month"]]);
  // Browsers close the tab with this one, and with Shift or Alt the others mean something else.
  await user.keyboard(`{${modifier}>}w{Shift>}l{/Shift}{Alt>}l{/Alt}{/${modifier}}`);
  expect(onViewChange).toHaveBeenCalledTimes(3);
});

it("shows the view keys in the menu but not on its button", async () => {
  render(<EventCalendar {...june} events={[]} />);
  const button = screen.getByRole("combobox", { name: "Calendar view" });
  await userEvent.click(button);
  expect((await screen.findAllByRole("option")).map((option) => option.textContent)).toEqual(["MonthCtrlM", "WeekW", "DayCtrlD", "ListCtrlL"]);
  expect(screen.getByRole("option", { name: "Month" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /search/i })).not.toBeInTheDocument();
});

it("has no keys for today or adding an event", async () => {
  render(<EventCalendar {...june} events={[]} onEventSave={() => {}} />);
  const add = screen.getByRole("button", { name: "Add event" });
  expect(add).toHaveTextContent(/^Add event$/);
  expect(screen.getByRole("button", { name: "Today" })).toHaveTextContent(/^Today$/);
  add.focus();
  await userEvent.keyboard("nt");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "June 2026" })).toBeInTheDocument();
});

it("leaves view keys to the form's fields", async () => {
  const onViewChange = vi.fn();
  render(<EventCalendar {...june} events={[]} onEventSave={() => {}} onViewChange={onViewChange} />);
  await userEvent.click(screen.getByRole("button", { name: "Add event" }));
  const title = await screen.findByRole("textbox", { name: "Title" });
  await userEvent.type(title, "wd");
  expect(title).toHaveValue("wd");
  expect(onViewChange).not.toHaveBeenCalled();
});

it("keeps focus when the next month has fewer weeks", async () => {
  const user = userEvent.setup();
  render(<EventCalendar locale="en-US" events={[]} defaultDate={new Date(2026, 7, 31)} onDateClick={() => {}} />);
  await user.click(screen.getByRole("button", { name: "Monday, August 31, 2026" }));
  await user.keyboard("{PageDown}");
  expect(screen.getByRole("button", { name: "Wednesday, September 30, 2026" })).toHaveFocus();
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
  expect(visible("Wednesday, June 10, 2026")).toHaveTextContent(/^10:00 PMLaunchDay 1 of 3$/);
  expect(visible("Thursday, June 11, 2026")).toHaveTextContent(/^All dayLaunchDay 2 of 3$/);
  expect(visible("Friday, June 12, 2026")).toHaveTextContent(/^– 1:00 AMLaunchDay 3 of 3$/);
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
  expect(visible("Standup")).toHaveTextContent(/^Standup9 AM$/);
  expect(visible("Sync")).toHaveTextContent(/^Sync9:30 AM$/);
  rerender(<EventCalendar {...june} locale="en-GB" events={events} />);
  expect(visible("Standup")).toHaveTextContent(/^Standup09:00$/);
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
  expect(screen.getByRole("listitem").querySelector('[aria-hidden="true"]')).toHaveTextContent(/^10:00 PM – 12:00 AMParty2 hr$/);
});

it("keeps its layers below the app's own", () => {
  render(<EventCalendar {...june} events={[]} data-testid="calendar" />);
  expect(screen.getByTestId("calendar")).toHaveClass("isolate");
});

it("waits for a controlled month before moving focus", async () => {
  const user = userEvent.setup();
  const props = { locale: "en-US", events: [], onDateClick: () => {} };
  const { rerender } = render(<EventCalendar {...props} date={at(1)} />);
  const start = screen.getByRole("button", { name: "Tuesday, June 30, 2026" });
  await user.click(start);
  await user.keyboard("{ArrowRight}");
  expect(start).toHaveFocus();
  rerender(<EventCalendar {...props} date={new Date(2026, 6, 1)} />);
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
  const chip = () => container.querySelector("[data-calendar-item] [aria-hidden] > span");
  expect(chip()).not.toHaveClass("hover:border-current/50");
  rerender(<EventCalendar {...props} onEventClick={() => {}} />);
  expect(chip()).toHaveClass("hover:border-current/50");
});

const week = { locale: "en-US", defaultDate: at(10), defaultView: "week" } as const;
const dayGroups = () => screen.getAllByRole("group", { name: /^\w+day, / }).map((group) => group.getAttribute("aria-label"));
const block = (title: string) => screen.getByText(title).closest<HTMLElement>("[data-calendar-item]")!;
const fakeNow = (now: Date) => vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"], now });

it("shows a week from its first day", () => {
  const { rerender } = render(<EventCalendar {...week} events={[]} />);
  expect(dayGroups()).toHaveLength(7);
  expect(dayGroups()[0]).toBe("Sunday, June 7, 2026");
  expect(dayGroups()[6]).toBe("Saturday, June 13, 2026");
  rerender(<EventCalendar {...week} events={[]} weekStartsOn={1} />);
  expect(dayGroups()[0]).toBe("Monday, June 8, 2026");
  expect(dayGroups()[6]).toBe("Sunday, June 14, 2026");
});

it("shows one day", () => {
  render(<EventCalendar {...week} defaultView="day" events={[]} />);
  expect(dayGroups()).toEqual(["Wednesday, June 10, 2026"]);
});

it("sizes and places a timed event", () => {
  render(<EventCalendar {...week} events={[{ ...standup, end: at(10, 10, 30) }]} />);
  expect(within(screen.getByRole("group", { name: "Wednesday, June 10, 2026" })).getByText("Standup")).toBeInTheDocument();
  expect(block("Standup").style).toMatchObject({ top: "36rem", height: "6rem" });
});

it("puts overlapping events side by side", () => {
  render(<EventCalendar {...week} events={[
    { id: "a", title: "First", start: at(10, 9), end: at(10, 11) },
    { id: "b", title: "Second", start: at(10, 10), end: at(10, 12) },
  ]} />);
  expect(block("First").style).toMatchObject({ width: "50%", insetInlineStart: "0%" });
  expect(block("Second").style).toMatchObject({ width: "50%", insetInlineStart: "50%" });
});

it("puts long events in the all-day row", () => {
  const { rerender } = render(<EventCalendar {...week} events={[
    standup,
    { id: "holiday", title: "Holiday", start: at(10), allDay: true },
    { id: "deploy", title: "Deploy", start: at(10, 9), end: at(11, 9) },
  ]} />);
  const allDay = within(screen.getByRole("group", { name: "All day" }));
  expect(allDay.getByText("Holiday")).toBeInTheDocument();
  expect(allDay.getByText("Deploy")).toBeInTheDocument();
  expect(allDay.queryByText("Standup")).not.toBeInTheDocument();
  rerender(<EventCalendar {...week} events={[standup]} />);
  expect(screen.queryByRole("group", { name: "All day" })).not.toBeInTheDocument();
});

it("collects extra all-day events", async () => {
  render(<EventCalendar {...week} maxEventsPerDay={1} events={[
    standup,
    { id: "a", title: "Holiday", start: at(10), allDay: true },
    { id: "b", title: "Birthday", start: at(10), allDay: true },
  ]} />);
  await userEvent.click(screen.getByRole("button", { name: "+1 more, Wednesday, June 10, 2026" }));
  const dialog = await screen.findByRole("dialog");
  expect(within(dialog).getAllByRole("listitem").map((item) => item.querySelector(".truncate")?.textContent)).toEqual(["Holiday", "Birthday"]);
});

it("opens a day from its week heading", async () => {
  const onDateChange = vi.fn();
  const onViewChange = vi.fn();
  const { unmount } = render(<EventCalendar {...week} events={[]} onDateChange={onDateChange} onViewChange={onViewChange} />);
  await userEvent.click(screen.getByRole("button", { name: "Thursday, June 11, 2026" }));
  expect(onDateChange).toHaveBeenCalledExactlyOnceWith(at(11));
  expect(onViewChange).toHaveBeenCalledExactlyOnceWith("day");
  expect(dayGroups()).toEqual(["Thursday, June 11, 2026"]);
  unmount();
  render(<EventCalendar {...week} events={[]} views={["week"]} />);
  expect(screen.queryByRole("button", { name: "Thursday, June 11, 2026" })).not.toBeInTheDocument();
});

it("follows the current time", () => {
  fakeNow(at(10, 9, 30));
  const { container, unmount } = render(<EventCalendar {...week} events={[]} />);
  const line = () => container.querySelector<HTMLElement>("[data-calendar-now]")!;
  expect(line().style.top).toBe("38rem");
  act(() => { vi.advanceTimersByTime(30 * 60_000); });
  expect(line().style.top).toBe("40rem");
  expect(container.querySelector('[aria-current="date"]')).toHaveAttribute("aria-label", "Wednesday, June 10, 2026");
  act(() => { vi.advanceTimersByTime(14 * 60 * 60_000); });
  expect(container.querySelectorAll('[aria-current="date"]')).toHaveLength(1);
  expect(container.querySelector('[aria-current="date"]')).toHaveAttribute("aria-label", "Thursday, June 11, 2026");
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});

it("starts near the current time", () => {
  fakeNow(at(10, 9, 30));
  const props = { locale: "en-US", events: [] };
  const { container, rerender } = render(<EventCalendar {...props} date={at(10)} view="week" />);
  const scroller = () => container.querySelector<HTMLElement>("[data-calendar-scroll]")!;
  expect(scroller().scrollTop).toBe(8.5 * 4 * 16);
  scroller().scrollTop = 100;
  rerender(<EventCalendar {...props} date={at(17)} view="week" />);
  expect(scroller().scrollTop).toBe(100);
  rerender(<EventCalendar {...props} date={at(17)} view="day" />);
  expect(scroller().scrollTop).toBe(7 * 4 * 16);
});

it("reports an event clicked in the time grid", async () => {
  const onEventClick = vi.fn();
  const onDateClick = vi.fn();
  render(<EventCalendar {...week} events={[standup]} onEventClick={onEventClick} onDateClick={onDateClick} />);
  await userEvent.click(screen.getByRole("button", { name: /^Standup, .*June 10, 2026/ }));
  expect(onEventClick).toHaveBeenCalledExactlyOnceWith(standup);
  expect(onDateClick).not.toHaveBeenCalled();
});

const slot = (date: Date) => screen.getByRole("button", { name: new Intl.DateTimeFormat("en-US", { dateStyle: "full", timeStyle: "short" }).format(date) });

it("reports a clicked half hour", async () => {
  const calls: unknown[] = [];
  render(<EventCalendar {...week} events={[]} onDateChange={(date) => calls.push(date)} onDateClick={(...args) => calls.push(args)} />);
  await userEvent.click(slot(at(11, 14, 30)));
  expect(calls).toEqual([at(11), [at(11, 14, 30), { allDay: false }]]);
});

it("has no slots without a handler", () => {
  const { container } = render(<EventCalendar {...week} events={[]} />);
  expect(container.querySelector("[data-calendar-slot]")).toBeNull();
});

it("moves between slots with the keyboard", async () => {
  const user = userEvent.setup();
  const onDateChange = vi.fn();
  const { container } = render(<EventCalendar {...week} events={[]} onDateChange={onDateChange} onDateClick={() => {}} />);
  const tabStops = container.querySelectorAll('[data-calendar-slot][tabindex="0"]');
  expect(tabStops).toHaveLength(1);
  expect(tabStops[0]).toBe(slot(at(10, 9)));
  act(() => slot(at(10, 9)).focus());
  for (const [key, date] of [
    ["{ArrowDown}", at(10, 9, 30)],
    ["{ArrowRight}", at(11, 9, 30)],
    ["{Home}", at(7, 9, 30)],
    ["{End}", at(13, 9, 30)],
  ] as const) {
    await user.keyboard(key);
    expect(slot(date)).toHaveFocus();
    expect(container.querySelectorAll('[data-calendar-slot][tabindex="0"]')).toHaveLength(1);
  }
  expect(onDateChange).not.toHaveBeenCalled();
  await user.keyboard("{ArrowRight}");
  expect(onDateChange).toHaveBeenLastCalledWith(at(14));
  expect(slot(at(14, 9, 30))).toHaveFocus();
  await user.keyboard("{PageUp}");
  expect(slot(at(7, 9, 30))).toHaveFocus();
});

it("moves by a day with page keys in day view", async () => {
  const user = userEvent.setup();
  render(<EventCalendar {...week} defaultView="day" events={[]} onDateClick={() => {}} />);
  act(() => slot(at(10, 9)).focus());
  await user.keyboard("{PageDown}");
  expect(slot(at(11, 9))).toHaveFocus();
  await user.keyboard("{ArrowLeft}");
  expect(slot(at(10, 9))).toHaveFocus();
});

it("stays within the day at its ends", async () => {
  const user = userEvent.setup();
  render(<EventCalendar {...week} events={[]} onDateClick={() => {}} />);
  await user.click(slot(at(10)));
  await user.keyboard("{ArrowUp}");
  expect(slot(at(10))).toHaveFocus();
  await user.click(slot(at(10, 23, 30)));
  await user.keyboard("{ArrowDown}");
  expect(slot(at(10, 23, 30))).toHaveFocus();
});

it("handles the day clocks jump forward", async () => {
  // Unsetting TZ does not bring back the system zone on Windows, so name it.
  const { timeZone } = new Intl.DateTimeFormat().resolvedOptions();
  process.env.TZ = "America/New_York";
  try {
    const user = userEvent.setup();
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { container } = render(<EventCalendar locale="en-US" defaultView="day" defaultDate={new Date(2026, 2, 8)} events={[]} onDateClick={() => {}} />);
    const buttons = [...container.querySelectorAll<HTMLElement>("[data-calendar-slot]")];
    expect(buttons).toHaveLength(48);
    act(() => buttons[18].focus());
    for (let index = 17; index >= 2; index--) {
      await user.keyboard("{ArrowUp}");
      expect(buttons[index]).toHaveFocus();
    }
    expect(error).not.toHaveBeenCalled();
  } finally {
    process.env.TZ = timeZone;
  }
});

const picker = () => within(screen.getByRole("grid", { name: "Day" }));

it("picks a day from the sidebar", async () => {
  const onDateChange = vi.fn();
  render(<EventCalendar {...week} defaultView="day" events={[]} onDateChange={onDateChange} />);
  await userEvent.click(picker().getByRole("button", { name: "Thursday, June 18, 2026" }));
  expect(onDateChange).toHaveBeenCalledExactlyOnceWith(at(18));
  expect(screen.getByRole("heading", { name: "June 18, 2026" })).toBeInTheDocument();
});

it("keeps the picker on the selected month", async () => {
  const user = userEvent.setup();
  const onDateChange = vi.fn();
  render(<EventCalendar locale="en-US" defaultDate={at(30)} defaultView="day" events={[]} onDateChange={onDateChange} />);
  const month = () => screen.getByRole("combobox", { name: "Month" });
  await user.click(screen.getByRole("button", { name: "Next" }));
  expect(month()).toHaveTextContent("Jul");
  onDateChange.mockClear();
  await user.click(screen.getByRole("button", { name: "Next month" }));
  expect(month()).toHaveTextContent("Aug");
  expect(onDateChange).not.toHaveBeenCalled();
});

it("shows app content in the sidebar", () => {
  const props = { locale: "en-US", events: [], date: at(10), daySidebar: "Event details" };
  const { rerender } = render(<EventCalendar {...props} view="day" />);
  expect(screen.getByText("Event details")).toBeInTheDocument();
  rerender(<EventCalendar {...props} view="week" />);
  expect(screen.queryByText("Event details")).not.toBeInTheDocument();
});

it("translates the picker", () => {
  render(<EventCalendar {...week} defaultView="day" events={[]} labels={{ day: "Hari", datePicker: { nextMonth: "Bulan depan" } }} />);
  expect(screen.getByRole("button", { name: "Bulan depan" })).toBeInTheDocument();
  expect(screen.getByRole("grid", { name: "Hari" })).toBeInTheDocument();
});

it("ignores a surrounding field", () => {
  const { container } = render(<Field label="When"><EventCalendar {...week} defaultView="day" events={[]} /></Field>);
  const id = screen.getByText("When").getAttribute("for");
  expect(id).toBeTruthy();
  expect(container.querySelector(`[id="${id}"]`)).toBeNull();
});

/** Gives the calendar a width, and returns a function that changes it. */
function stubWidth(initial: number) {
  const observers = new Set<() => void>();
  vi.stubGlobal("ResizeObserver", class {
    constructor(private callback: () => void) {}
    observe() { observers.add(this.callback); }
    unobserve() {}
    disconnect() { observers.delete(this.callback); }
  });
  const width = vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(initial);
  return (next: number) => act(() => {
    width.mockReturnValue(next);
    observers.forEach((callback) => callback());
  });
}

it("shows dots and the selected day's events when narrow", async () => {
  stubWidth(360);
  const { container } = render(<EventCalendar locale="en-US" defaultDate={at(10)} events={calls(5)} />);
  const cell = screen.getByRole("gridcell", { selected: true });
  expect(cell.querySelectorAll("[data-calendar-dot]")).toHaveLength(3);
  expect(cell).toHaveTextContent("10+2");
  const list = within(screen.getByRole("region", { name: "Wednesday, June 10, 2026" }));
  expect(list.getAllByRole("listitem")).toHaveLength(5);
  expect(container.querySelector("kbd")).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Friday, June 12, 2026" }));
  expect(screen.getByText("No events this day")).toBeInTheDocument();
});

it("names a narrow day's events", () => {
  stubWidth(360);
  render(<EventCalendar {...june} events={calls(2)} />);
  expect(screen.getByRole("button", { name: "Wednesday, June 10, 2026, Call 1, Call 2" })).toBeInTheDocument();
});

it("reads a day before reporting it when narrow", async () => {
  stubWidth(360);
  const onDateChange = vi.fn();
  const onDateClick = vi.fn();
  render(<EventCalendar {...june} events={[]} onDateChange={onDateChange} onDateClick={onDateClick} />);
  const button = screen.getByRole("button", { name: "Friday, June 12, 2026" });
  await userEvent.click(button);
  expect(onDateChange).toHaveBeenCalledExactlyOnceWith(at(12));
  expect(onDateClick).not.toHaveBeenCalled();
  await userEvent.click(button);
  expect(onDateClick).toHaveBeenCalledExactlyOnceWith(at(12), { allDay: true });
});

it("hides the date picker and keeps the sidebar when narrow", () => {
  stubWidth(360);
  render(<EventCalendar {...week} defaultView="day" events={[]} daySidebar="Event details" />);
  expect(screen.getByText("Event details")).toBeInTheDocument();
  expect(screen.queryByRole("grid", { name: "Day" })).not.toBeInTheDocument();
});

it("stays wide while hidden and follows its width", () => {
  const resize = stubWidth(0);
  render(<EventCalendar {...june} events={[standup]} />);
  const chip = () => within(screen.getByRole("grid")).queryByText("Standup");
  expect(chip()).toBeInTheDocument();
  resize(360);
  expect(chip()).not.toBeInTheDocument();
  resize(0);
  expect(chip()).not.toBeInTheDocument();
  resize(800);
  expect(chip()).toBeInTheDocument();
});

it("keeps focus in the calendar when a heading opens its day", async () => {
  const { container } = render(<EventCalendar {...week} events={[]} onDateClick={() => {}} />);
  await userEvent.click(screen.getByRole("button", { name: "Thursday, June 11, 2026" }));
  expect(container.querySelector("[data-calendar-scroll]")).toHaveFocus();
});

it("keeps hour labels and event times on one line", () => {
  const { container } = render(<EventCalendar {...week} events={[{ ...standup, end: at(10, 11) }]} />);
  expect(within(block("Standup")).getByText("9 AM")).toHaveClass("truncate");
  expect(within(container).getAllByText("9 AM")[0]).toHaveAttribute("dir", "auto");
});

it("returns the picker to the selected month after browsing", async () => {
  const user = userEvent.setup();
  render(<EventCalendar locale="en-US" defaultDate={new Date(2026, 11, 31)} defaultView="day" events={[]} />);
  const month = () => screen.getByRole("combobox", { name: "Month" });
  await user.click(picker().getByRole("button", { name: "Friday, January 1, 2027" }));
  expect(month()).toHaveTextContent("Jan");
  await user.click(screen.getByRole("button", { name: "Previous" }));
  expect(month()).toHaveTextContent("Dec");
  await user.click(screen.getByRole("button", { name: "Next month" }));
  await user.click(screen.getByRole("button", { name: "Next month" }));
  await user.click(picker().getByRole("button", { name: "Wednesday, February 10, 2027" }));
  await user.click(screen.getByRole("button", { name: "Previous" }));
  expect(month()).toHaveTextContent("Feb");
});

it("starts near the current time once a hidden calendar is shown", () => {
  const resize = stubWidth(0);
  const { container } = render(<EventCalendar {...week} events={[]} />);
  const scroller = container.querySelector("[data-calendar-scroll]")!;
  // Browsers ignore scrolling while an element is hidden.
  scroller.scrollTop = 0;
  resize(800);
  expect(scroller.scrollTop).toBe(7 * 4 * 16);
  scroller.scrollTop = 100;
  resize(0);
  resize(800);
  expect(scroller.scrollTop).toBe(100);
});

it("attaches a forwarded ref once", async () => {
  const ref = vi.fn();
  render(<EventCalendar {...june} ref={ref} events={[]} />);
  await userEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(ref).toHaveBeenCalledOnce();
});

it("renders without ResizeObserver", () => {
  vi.stubGlobal("ResizeObserver", undefined);
  render(<EventCalendar {...june} events={[]} />);
  expect(screen.getByRole("grid")).toBeInTheDocument();
});

it("does not flicker between layouts when a scrollbar comes and goes", () => {
  const resize = stubWidth(630);
  render(<EventCalendar {...june} events={[standup]} />);
  const chip = () => within(screen.getByRole("grid")).queryByText("Standup");
  resize(650);
  expect(chip()).not.toBeInTheDocument();
  resize(670);
  expect(chip()).toBeInTheDocument();
  resize(650);
  expect(chip()).toBeInTheDocument();
});

it("scrolls a narrow week to today", async () => {
  fakeNow(at(12, 9));
  stubWidth(360);
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(94);
  const { container } = render(<EventCalendar {...week} defaultDate={at(7)} events={[]} onDateClick={() => {}} />);
  const scroller = container.querySelector("[data-calendar-scroll]")!;
  expect(scroller.scrollLeft).toBe(0);
  await userEvent.click(slot(at(8, 9)));
  expect(scroller.scrollLeft).toBe(0);
  await userEvent.click(screen.getByRole("button", { name: "Today" }));
  expect(scroller.scrollLeft).toBe(5 * 94);
});

it("marks sidebar days that have events", () => {
  const event = (id: string, date: number, tone?: CalendarEvent["tone"]) => ({ id, title: `Event ${id}`, start: at(date, 9), tone });
  render(<EventCalendar locale="en-US" defaultDate={at(10)} defaultView="day" events={[
    event("a", 15, "teal"), event("b", 15, "danger"), event("c", 15), event("d", 15),
    { id: "trip", title: "Trip", start: at(17), end: at(19), allDay: true, tone: "purple" },
  ]} />);
  const cell = (name: string) => screen.getByRole("button", { name }).closest("td")!;
  const busy = cell("Monday, June 15, 2026, Event a, Event b, Event c, Event d");
  expect([...busy.querySelectorAll("[data-calendar-dot]")].map((dot) => dot.className)).toEqual([
    expect.stringMatching(/teal/), expect.stringMatching(/danger/), expect.any(String),
  ]);
  expect(cell("Wednesday, June 17, 2026, Trip").querySelectorAll("[data-calendar-dot]")).toHaveLength(1);
  expect(cell("Thursday, June 18, 2026, Trip").querySelectorAll("[data-calendar-dot]")).toHaveLength(1);
  expect(cell("Friday, June 19, 2026").querySelector("[data-calendar-dot]")).toBeNull();
});

it("explains each row of the list", () => {
  const { rerender } = render(<EventCalendar {...june} defaultView="list" events={[
    standup, { id: "offsite", title: "Offsite", start: at(29), end: new Date(2026, 6, 3), allDay: true }, { id: "release", title: "Release", start: at(10, 15) },
  ]} />);
  const rows = (date: string) => within(screen.getByRole("region", { name: date })).getAllByRole("listitem")
    .map((row) => row.querySelector("[aria-hidden]")!.textContent!.replace(/\s/g, " "));
  expect(rows("Wednesday, June 10, 2026")).toEqual(["9:00 – 9:30 AMStandup30 min", "3:00 PMRelease"]);
  expect(rows("Monday, June 29, 2026")).toEqual(["All dayOffsiteDay 1 of 4"]);
  expect(rows("Tuesday, June 30, 2026")).toEqual(["All dayOffsiteDay 2 of 4"]);
  rerender(<EventCalendar {...june} view="list" labels={{ dayOf: (number, total) => `Hari ${number}/${total}` }} events={[
    { id: "offsite", title: "Offsite", start: at(29), end: new Date(2026, 6, 3), allDay: true },
  ]} />);
  expect(rows("Tuesday, June 30, 2026")).toEqual(["All dayOffsiteHari 2/4"]);
});

it.each(["month", "week", "day", "list"] as const)("sits in a layered card in %s view", (view) => {
  render(<EventCalendar {...june} view={view} events={[standup]} data-testid="calendar" />);
  const root = screen.getByTestId("calendar");
  expect(root).toHaveClass("bg-sato-layer-shell");
  const panel = root.querySelector(".bg-sato-layer-panel[data-calendar-panel]")!;
  expect(panel).not.toContainElement(screen.getByRole("heading", { level: 2 }));
  expect(panel).toHaveTextContent("Wed");
});
