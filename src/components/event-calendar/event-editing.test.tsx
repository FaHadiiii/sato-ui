import { useState } from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EventCalendar, type CalendarEvent, type EventCalendarProps } from "./index";
import { createToastManager, Toast } from "../toast";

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
// Toasts are dialogs too.
const closed = () => waitFor(() => expect(screen.queryAllByRole("dialog").filter((dialog) => !dialog.closest("[role=region]"))).toEqual([]));

describe("details", () => {
  it.each(["month", "week", "day", "list"] as const)("opens event details in %s view", async (view) => {
    render(<EventCalendar {...base} defaultView={view} onEventDelete={() => {}} />);
    await userEvent.click(item());
    expect(await card()).toHaveTextContent(/Wednesday, June 10, 2026.*9:00\s–\s9:30\sAM · 30 min/);
  });

  it.each([
    [{ start: at(10), end: at(12), allDay: true }, /Wed, Jun 10\s–\sThu, Jun 11, 2026.*All day · 2 days$/],
    [{ start: at(10, 22), end: at(12, 1) }, /Wed, Jun 10, 2026.*10:00\sPM.*Fri, Jun 12, 2026.*1:00\sAM.*1 day 3 hr$/],
    [{ start: at(10, 9), end: undefined }, /June 10, 2026.*9:00\sAM$/],
    [{ start: at(10, 22), end: at(11) }, /June 10, 2026.*10:00\sPM – 12:00\sAM · 2 hr/],
  ])("describes when an event happens %#", async (times, text) => {
    render(<EventCalendar {...base} events={[{ ...standup, ...times }]} eventDetails />);
    await userEvent.click(screen.getAllByRole("button", { name: /^Standup, / })[0]);
    expect((await card()).querySelector("[data-calendar-when]")).toHaveTextContent(text);
  });

  it.each([
    [{ eventDetails: true }, []],
    [{ onEventSave: () => {} }, ["Duplicate", "Edit"]],
    [{ onEventSave: () => {}, onEventDelete: () => {} }, ["Delete", "Duplicate", "Edit"]],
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

describe("form", () => {
  const latest = (save: ReturnType<typeof vi.fn>) => save.mock.lastCall as [Meeting, { action: string; previous?: Meeting }];
  const field = (name: string) => screen.getByLabelText(name) as HTMLInputElement;
  const set = (name: string, value: string) => fireEvent.change(field(name), { target: { value } });
  const press = (name: string) => userEvent.click(screen.getByRole("button", { name }));
  const values = () => ["Starts", "Start time", "Ends", "End time"].map((name) => (screen.queryByLabelText(name) as HTMLInputElement | null)?.value);

  async function edit() {
    await userEvent.click(item());
    await card();
    await press("Edit");
    return card("Edit event");
  }

  async function add() {
    await press("Add event");
    return card("Add event");
  }

  it("edits an event", async () => {
    const save = vi.fn();
    render(<EventCalendar {...base} onEventSave={save} />);
    await edit();
    await waitFor(() => expect(field("Title")).toHaveFocus());
    expect(values()).toEqual(["2026-06-10", "09:00", "2026-06-10", "09:30"]);
    set("Title", " Sync ");
    set("Start time", "10:00");
    await press("Save");
    expect(save).toHaveBeenCalledExactlyOnceWith(
      { ...standup, title: "Sync", start: at(10, 10), end: at(10, 10, 30) }, { action: "edit", previous: standup },
    );
    await closed();
    await waitFor(() => expect(item()).toHaveFocus());
  });

  it("moves the end after a start date is cleared and typed again", async () => {
    render(<EventCalendar {...base} onEventSave={() => {}} />);
    await edit();
    set("Starts", "");
    set("Starts", "2026-07-01");
    expect(values()).toEqual(["2026-07-01", "09:00", "2026-07-01", "09:30"]);
  });

  it("adds an event from the header", async () => {
    const save = vi.fn();
    render(<EventCalendar {...base} onEventSave={save} />);
    await add();
    expect(values()).toEqual(["2026-06-10", "09:00", "2026-06-10", "10:00"]);
    set("Title", "Trip");
    await userEvent.click(screen.getByRole("switch", { name: "All day" }));
    expect(values()).toEqual(["2026-06-10", undefined, "2026-06-10", undefined]);
    await press("Save");
    expect(save).toHaveBeenCalledExactlyOnceWith(
      { id: expect.stringMatching(/./), title: "Trip", start: at(10), end: at(11), allDay: true, tone: "neutral" }, { action: "add" },
    );
    await add();
    set("Title", "Second");
    await press("Save");
    expect(latest(save)[0].id).not.toBe(save.mock.calls[0][0].id);
  });

  it("adds an event on a pressed day", async () => {
    const onDateClick = vi.fn();
    render(<EventCalendar {...base} onEventSave={() => {}} onDateClick={onDateClick} />);
    await userEvent.click(screen.getByRole("button", { name: /June 18/ }));
    await card("Add event");
    expect(onDateClick).toHaveBeenCalledExactlyOnceWith(at(18), { allDay: true });
    expect(screen.getByRole("switch", { name: "All day" })).toBeChecked();
    expect(values()).toEqual(["2026-06-18", undefined, "2026-06-18", undefined]);
  });

  it("adds an event at a pressed time", async () => {
    const { container } = render(<EventCalendar {...base} defaultView="day" onEventSave={() => {}} />);
    const slots = container.querySelectorAll("[data-calendar-slot]");
    expect(slots).toHaveLength(48);
    await userEvent.click(slots[27]);
    await card("Add event");
    expect(values()).toEqual(["2026-06-10", "13:30", "2026-06-10", "14:30"]);
  });

  it("reads a narrow day before adding", async () => {
    vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(360);
    render(<EventCalendar {...base} onEventSave={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: /June 18/ }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /June 18/ }));
    expect(await card("Add event")).toBeInTheDocument();
  });

  it("only closes the card when a day is pressed", async () => {
    render(<EventCalendar {...base} onEventSave={() => {}} />);
    await userEvent.click(item());
    await card();
    await userEvent.click(screen.getByRole("button", { name: /June 18/ }));
    await closed();
    await userEvent.click(screen.getByRole("button", { name: /June 18/ }));
    expect(await card("Add event")).toBeInTheDocument();
  });

  it("only closes the more popover when a day is pressed", async () => {
    const events = [1, 2, 3, 4, 5].map((index) => ({ ...standup, id: String(index), title: `Call ${index}` }));
    render(<EventCalendar {...base} events={events} onEventSave={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: /^\+2 more/ }));
    await screen.findByRole("dialog");
    await userEvent.click(screen.getByRole("button", { name: /June 18/ }));
    await closed();
  });

  it("stays open when a double click lands outside", async () => {
    render(<EventCalendar {...base} onEventSave={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: /June 18/ }));
    await userEvent.click(document.body);
    expect(await card("Add event")).toBeInTheDocument();
  });

  it("shows field errors", async () => {
    const save = vi.fn();
    render(<EventCalendar {...base} onEventSave={save} />);
    await edit();
    set("Title", " ");
    set("End time", "08:00");
    await press("Save");
    expect(field("Title")).toHaveAccessibleDescription("Enter a title");
    expect(field("Ends")).toHaveAccessibleDescription("End must be after the start");
    expect(field("Title")).toHaveFocus();
    set("Title", "Sync");
    set("End time", "");
    await press("Save");
    expect(field("Ends")).toHaveAccessibleDescription("Enter both an end date and time, or leave both empty");
    set("Starts", "");
    await press("Save");
    expect(field("Starts")).toHaveAccessibleDescription("Enter a valid start");
    expect(save).not.toHaveBeenCalled();
  });

  it("does not drop a half-typed end", async () => {
    const save = vi.fn();
    render(<EventCalendar {...base} onEventSave={save} />);
    await edit();
    set("Ends", "");
    set("End time", "");
    Object.defineProperty(field("Ends"), "validity", { value: { badInput: true } });
    await press("Save");
    expect(field("Ends")).toBeInvalid();
    expect(save).not.toHaveBeenCalled();
  });

  it("saves once and cannot close while saving", async () => {
    let finish = () => {};
    const save = vi.fn(() => new Promise<void>((resolve) => { finish = resolve; }));
    render(<EventCalendar {...base} onEventSave={save} />);
    const dialog = await edit();
    const form = dialog.querySelector("form")!;
    fireEvent.submit(form);
    fireEvent.submit(form);
    expect(save).toHaveBeenCalledOnce();
    await waitFor(() => expect(within(dialog).getByRole("button", { name: /Save/ })).toHaveAttribute("aria-busy", "true"));
    await userEvent.keyboard("{Escape}");
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: "Cancel" })).toBeDisabled();
    finish();
    await closed();
  });

  it("does not save again while closing", async () => {
    const save = vi.fn();
    render(<EventCalendar {...base} onEventSave={save} />);
    const form = (await edit()).querySelector("form")!;
    act(() => {
      form.requestSubmit();
      form.requestSubmit();
    });
    expect(save).toHaveBeenCalledOnce();
  });

  it.each([
    ["throws", () => { throw new Error("offline"); }],
    ["rejects", () => Promise.reject(new Error("offline"))],
  ])("keeps the form when saving %s", async (_, fail) => {
    const save = vi.fn().mockImplementationOnce(fail);
    render(<EventCalendar {...base} onEventSave={save} />);
    await edit();
    set("Title", "Sync");
    await press("Save");
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't save. Try again.");
    expect(field("Title")).toHaveValue("Sync");
    await waitFor(() => expect(screen.getByRole("button", { name: "Save" })).toHaveFocus());
    await press("Save");
    await closed();
    expect(save).toHaveBeenCalledTimes(2);
  });

  it("keeps typed values when events change", async () => {
    const save = vi.fn();
    const { rerender } = render(<EventCalendar {...base} onEventSave={save} />);
    await edit();
    set("Title", "Sync");
    const newer = { ...standup, room: "Red" };
    rerender(<EventCalendar {...base} events={[newer]} onEventSave={save} />);
    expect(field("Title")).toHaveValue("Sync");
    await press("Save");
    expect(save).toHaveBeenCalledExactlyOnceWith({ ...newer, title: "Sync" }, { action: "edit", previous: newer });
  });

  it("still saves when the event is gone", async () => {
    const save = vi.fn();
    const { rerender } = render(<EventCalendar {...base} onEventSave={save} />);
    await edit();
    set("Title", "Sync");
    rerender(<EventCalendar {...base} events={[]} onEventSave={save} />);
    await press("Save");
    expect(save).toHaveBeenCalledExactlyOnceWith({ ...standup, title: "Sync" }, { action: "edit", previous: standup });
  });

  it("closes only untouched forms on an outside press", async () => {
    render(<EventCalendar {...base} onEventSave={() => {}} />);
    await add();
    const later = Date.now() + 1000;
    vi.spyOn(Date, "now").mockImplementation(() => later);
    await userEvent.click(document.body);
    await closed();
    vi.restoreAllMocks();
    await add();
    set("Title", "Trip");
    await userEvent.click(document.body);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await press("Cancel");
    await closed();
    await add();
    expect(field("Title")).toHaveValue("");
    set("Title", "Trip");
    await userEvent.keyboard("{Escape}");
    await closed();
  });

  it("does not submit a surrounding form", async () => {
    const submit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    const save = vi.fn();
    render(<form onSubmit={submit}><EventCalendar {...base} onEventSave={save} /></form>);
    await add();
    await userEvent.type(field("Title"), "Trip{Enter}");
    expect(save).toHaveBeenCalledOnce();
    expect(submit).not.toHaveBeenCalled();
  });

  it("survives unmounting while saving", async () => {
    let fail = (_: Error) => {};
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const { unmount } = render(<EventCalendar {...base} onEventSave={() => new Promise((_, reject) => { fail = reject; })} />);
    await edit();
    await press("Save");
    unmount();
    await act(async () => fail(new Error("offline")));
    expect(errors).not.toHaveBeenCalled();
  });
});

describe("duplicate, delete, and toasts", () => {
  const press = async (name: string) => userEvent.click(await screen.findByRole("button", { name }));
  const toast = (text: string) => screen.findByText(text, { selector: "[role=region] *" });
  const deferred = () => {
    let resolve = () => {};
    let reject = (_: Error) => {};
    const promise = new Promise<void>((yes, no) => { resolve = yes; reject = no; });
    return { promise, resolve, reject };
  };

  /** An app that applies each change at once. */
  function App({ onEventSave, onEventDelete, ...props }: Partial<EventCalendarProps<Meeting>>) {
    const [events, setEvents] = useState<readonly Meeting[]>([standup]);
    return <EventCalendar {...base} {...props} events={events}
      onEventSave={(event, context) => {
        const result = onEventSave?.(event, context);
        setEvents((current) => [...current.filter(({ id }) => id !== event.id), event]);
        return result;
      }}
      onEventDelete={(event) => {
        setEvents((current) => current.filter((other) => other !== event));
        return onEventDelete?.(event);
      }} />;
  }

  it("duplicates an event", async () => {
    const save = vi.fn();
    render(<App onEventSave={save} />);
    await userEvent.click(item());
    await press("Duplicate");
    expect(save).toHaveBeenCalledExactlyOnceWith(
      { ...standup, id: expect.not.stringMatching(/^standup$/), title: "Standup (copy)" }, { action: "duplicate", previous: standup },
    );
    expect(await toast("Event duplicated")).toBeInTheDocument();
    expect(item(/^Standup \(copy\), /)).toBeInTheDocument();
  });

  it("deletes and restores an event once", async () => {
    const save = vi.fn();
    const remove = vi.fn();
    render(<App onEventSave={save} onEventDelete={remove} />);
    await userEvent.click(item());
    await press("Delete");
    expect(remove).toHaveBeenCalledExactlyOnceWith(standup);
    expect(await toast("“Standup” deleted")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("button", { name: /^Standup, / })).not.toBeInTheDocument());
    await waitFor(() => expect(document.body).not.toHaveFocus());
    await press("Next");
    const undo = screen.getByRole("button", { name: "Undo" });
    fireEvent.click(undo);
    fireEvent.click(undo);
    expect(save).toHaveBeenCalledExactlyOnceWith(standup, { action: "restore" });
    expect(await toast("Event restored")).toBeInTheDocument();
    await press("Previous");
    expect(item()).toBeInTheDocument();
  });

  it("returns focus after Undo", async () => {
    render(<App />);
    await userEvent.click(item());
    await press("Delete");
    (await screen.findByRole("button", { name: "Undo" })).focus();
    await userEvent.keyboard("{Enter}");
    await toast("Event restored");
    await waitFor(() => expect(document.activeElement).toHaveAttribute("data-calendar-day"));
  });

  it("does not take focus back after someone moves on", async () => {
    const props = { ...base, eventDetails: true };
    const { rerender } = render(<><EventCalendar {...props} /><p>Text</p></>);
    await userEvent.click(item());
    await card();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(item()).toHaveFocus());
    await userEvent.click(screen.getByText("Text"));
    rerender(<><EventCalendar {...props} events={[]} /><p>Text</p></>);
    expect(document.body).toHaveFocus();
  });

  it("offers no Undo without saving", async () => {
    render(<EventCalendar {...base} onEventDelete={() => {}} />);
    await userEvent.click(item());
    await press("Delete");
    await toast("“Standup” deleted");
    expect(screen.queryByRole("button", { name: "Undo" })).not.toBeInTheDocument();
  });

  it("retries a failed restore", async () => {
    const save = vi.fn().mockRejectedValueOnce(new Error("offline"));
    render(<EventCalendar {...base} onEventSave={save} onEventDelete={() => {}} />);
    await userEvent.click(item());
    await press("Delete");
    await press("Undo");
    expect(await toast("Couldn't restore “Standup”")).toBeInTheDocument();
    await press("Try again");
    expect(await toast("Event restored")).toBeInTheDocument();
    expect(save).toHaveBeenCalledTimes(2);
  });

  it("keeps the card while deleting", async () => {
    const { promise, reject } = deferred();
    render(<App onEventDelete={() => promise} />);
    await userEvent.click(item());
    await press("Delete");
    await waitFor(() => expect(screen.queryByRole("button", { name: /^Standup, / })).not.toBeInTheDocument());
    const dialog = await card();
    expect(within(dialog).getByRole("button", { name: "Delete" })).toBeDisabled();
    await userEvent.keyboard("{Escape}");
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(dialog).toBeInTheDocument();
    await act(async () => reject(new Error("offline")));
    expect(within(dialog).getByRole("alert")).toHaveTextContent("Couldn't delete “Standup”");
    expect(within(dialog).getByRole("button", { name: "Delete" })).toBeEnabled();
    await userEvent.click(within(dialog).getByRole("button", { name: "Close" }));
    await closed();
  });

  it("reports a failure without a card in the app's toasts", async () => {
    const { promise, reject } = deferred();
    const manager = createToastManager();
    const view = (calendar: boolean) => <>
      <Toast toastManager={manager} viewportLabel="App messages" />
      {calendar && <EventCalendar {...base} toastManager={manager} onEventDelete={() => promise} />}
    </>;
    const { rerender } = render(view(true));
    expect(screen.getAllByRole("region", { name: /App messages|Notifications/ })).toHaveLength(1);
    await userEvent.click(item());
    await press("Delete");
    rerender(view(false));
    await act(async () => reject(new Error("offline")));
    expect(await toast("Couldn't delete “Standup”")).toBeInTheDocument();
  });

  it("confirms saved events", async () => {
    render(<App />);
    await press("Add event");
    await card("Add event");
    await userEvent.type(screen.getByLabelText("Title"), "Trip{Enter}");
    expect(await toast("Event added")).toBeInTheDocument();
    await userEvent.click(item());
    await press("Edit");
    await card("Edit event");
    await press("Save");
    expect(await toast("Event saved")).toBeInTheDocument();
  });

  it("translates editing text", async () => {
    render(<App labels={{ editing: { delete: "Padam", deleted: (title) => `${title} dipadam`, undo: "Batal", add: "Tambah", titleRequired: "Isi tajuk", save: "Simpan" } }} />);
    await press("Tambah");
    await card("Tambah");
    await press("Simpan");
    expect(screen.getByLabelText("Title")).toHaveAccessibleDescription("Isi tajuk");
    await press("Cancel");
    await closed();
    await userEvent.click(item());
    await press("Padam");
    expect(await toast("Standup dipadam")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Batal" })).toBeInTheDocument();
  });
});
