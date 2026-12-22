import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EventCalendar, type CalendarEvent } from "./index";

const at = (date: number, hour = 0, minute = 0) => new Date(2026, 5, date, hour, minute);
const standup = { id: "standup", title: "Standup", start: at(10, 9), end: at(10, 9, 30), room: "Blue" };
type Meeting = CalendarEvent & { room?: string };
const base = { locale: "en-US", defaultDate: at(10), events: [standup] as readonly Meeting[] };

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const item = (name = /^Standup, /) => screen.getByRole("button", { name });
const card = (name = "Standup") => screen.findByRole("dialog", { name });
const closed = () => waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

describe("details", () => {
  it.each(["month", "week", "day", "list"] as const)("opens event details in %s view", async (view) => {
    render(<EventCalendar {...base} defaultView={view} onEventDelete={() => {}} />);
    await userEvent.click(item());
    expect(await card()).toHaveTextContent(/Wednesday, June 10, 2026.*9:00\s–\s9:30\sAM · 30 min/);
  });

  it.each([
    [{ start: at(10), end: at(12), allDay: true }, /June 10\s–\sThursday, June 11, 2026.*All day/],
    [{ start: at(10, 22), end: at(12, 1) }, /June 10, 2026.*10:00\sPM.*June 12, 2026.*1:00\sAM · 1 day 3 hr/],
    [{ start: at(10, 9), end: undefined }, /June 10, 2026.*9:00\sAM$/],
    [{ start: at(10, 22), end: at(11) }, /June 10, 2026.*10:00\sPM – 12:00\sAM · 2 hr/],
  ])("describes when an event happens %#", async (times, text) => {
    render(<EventCalendar {...base} events={[{ ...standup, ...times }]} eventDetails />);
    await userEvent.click(screen.getAllByRole("button", { name: /^Standup, / })[0]);
    expect((await card()).querySelector("[data-calendar-when]")).toHaveTextContent(text);
  });

  it.each([
    [{ eventDetails: true }, []],
    [{ onEventSave: () => {} }, ["Edit", "Duplicate"]],
    [{ onEventDelete: () => {} }, ["Delete"]],
  ])("offers only allowed actions %#", async (props, names) => {
    render(<EventCalendar {...base} {...props} />);
    await userEvent.click(item());
    const buttons = within(await card()).getAllByRole("button").map((button) => button.textContent || button.getAttribute("aria-label"));
    expect(buttons).toEqual(["Close", ...names]);
  });

  it("leaves clicks to the app when details are off", async () => {
    const onEventClick = vi.fn();
    render(<EventCalendar {...base} eventDetails={false} onEventDelete={() => {}} onEventClick={onEventClick} />);
    await userEvent.click(item());
    expect(onEventClick).toHaveBeenCalledExactlyOnceWith(standup);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("runs the app's click handler too", async () => {
    const onEventClick = vi.fn();
    render(<EventCalendar {...base} eventDetails onEventClick={onEventClick} />);
    await userEvent.click(item());
    expect(onEventClick).toHaveBeenCalledExactlyOnceWith(standup);
    expect(await card()).toBeInTheDocument();
  });

  it("opens from the more popover", async () => {
    const user = userEvent.setup();
    const events = [1, 2, 3, 4, 5].map((index) => ({ ...standup, id: String(index), title: `Call ${index}` }));
    render(<EventCalendar {...base} events={events} eventDetails />);
    await user.click(screen.getByRole("button", { name: /^\+2 more/ }));
    await user.click(within(await screen.findByRole("dialog")).getByRole("button", { name: /^Call 5/ }));
    expect(await card("Call 5")).toBeInTheDocument();
    await waitFor(() => expect(screen.getAllByRole("dialog")).toHaveLength(1));
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.getByRole("button", { name: /^\+2 more/ })).toHaveFocus());
  });

  it("opens a centered dialog when narrow", async () => {
    vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(360);
    render(<EventCalendar {...base} onEventDelete={() => {}} />);
    await userEvent.click(item());
    expect((await card()).querySelector("[data-calendar-details=dialog]")).toBeInTheDocument();
  });

  it("follows its event and closes when it is gone", async () => {
    const props = { ...base, eventDetails: true };
    const { rerender } = render(<EventCalendar {...props} />);
    await userEvent.click(item());
    await card();
    rerender(<EventCalendar {...props} events={[{ ...standup, title: "Renamed" }]} />);
    expect(await card("Renamed")).toBeInTheDocument();
    rerender(<EventCalendar {...props} events={[]} />);
    await closed();
  });

  it("closes when the visible dates change", async () => {
    const props = { ...base, eventDetails: true };
    const { rerender } = render(<EventCalendar {...props} date={at(10)} />);
    await userEvent.click(item());
    await card();
    rerender(<EventCalendar {...props} date={new Date(2026, 6, 10)} />);
    await closed();
  });

  it("returns focus", async () => {
    const user = userEvent.setup();
    const props = { ...base, eventDetails: true };
    const { container, rerender } = render(<EventCalendar {...props} />);
    await user.click(item());
    await card();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(item()).toHaveFocus());
    rerender(<EventCalendar {...props} events={[]} />);
    expect(container.contains(document.activeElement)).toBe(true);
    expect(document.activeElement).toHaveAttribute("data-calendar-day");
  });

  it("changes nothing without the new props", () => {
    const { container } = render(<EventCalendar {...base} defaultView="week" />);
    expect(screen.queryByRole("button", { name: /Standup/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add event" })).not.toBeInTheDocument();
    expect(container.querySelector("[data-calendar-slot]")).toBeNull();
    expect(screen.queryByRole("region", { name: "Notifications" })).not.toBeInTheDocument();
  });
});
