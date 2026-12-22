import { afterEach, describe, expect, it } from "vitest";
import { eventSpans, fillsDays, layoutDays, layoutTimes, type CalendarEvent } from "./layout";

const at = (date: number, hour = 0, minute = 0) => new Date(2026, 5, date, hour, minute);
const event = (id: string, start: Date, end?: Date, allDay = false): CalendarEvent => ({ id, title: id, start, end, allDay });
const only = (item: CalendarEvent) => eventSpans([item])[0];

describe("eventSpans", () => {
  it("treats an all-day end as exclusive", () => {
    expect(only(event("trip", at(10), at(13), true))).toMatchObject({ first: at(10), last: at(12) });
  });

  it("ignores times on all-day events", () => {
    expect(only(event("trip", at(10, 15), at(12, 9), true))).toMatchObject({ first: at(10), last: at(11) });
  });

  it("does not cover a day that starts at the event's end", () => {
    expect(only(event("shift", at(10, 22), at(11)))).toMatchObject({ first: at(10), last: at(10) });
  });

  it("covers both days when a timed event crosses midnight", () => {
    expect(only(event("shift", at(10, 22), at(11, 1)))).toMatchObject({ first: at(10), last: at(11) });
  });

  it.each([
    ["missing", undefined],
    ["equal to the start", at(10, 9)],
    ["before the start", at(9)],
    ["invalid", new Date(NaN)],
  ])("covers only the start day when the end is %s", (_, end) => {
    const span = only(event("call", at(10, 9), end));
    expect(span).toMatchObject({ first: at(10), last: at(10) });
    expect(span.end).toBeUndefined();
  });

  it("skips events with an invalid start", () => {
    expect(eventSpans([event("broken", new Date(NaN))])).toEqual([]);
  });

  it("orders events predictably", () => {
    const spans = eventSpans([
      event("nine", at(10, 9)),
      event("eight", at(10, 8)),
      event("all-day", at(10), undefined, true),
      event("two-day", at(10, 12), at(11, 12)),
    ]);
    expect(spans.map((span) => span.event.id)).toEqual(["two-day", "all-day", "eight", "nine"]);
  });
});

describe("layoutDays", () => {
  it("splits an event at the week boundary", () => {
    const spans = eventSpans([event("offsite", at(12), at(16), true)]);
    expect(layoutDays(spans, at(7))).toMatchObject([{ column: 5, columns: 2, continuesBefore: false, continuesAfter: true }]);
    expect(layoutDays(spans, at(14))).toMatchObject([{ column: 0, columns: 2, continuesBefore: true, continuesAfter: false }]);
    expect(layoutDays(spans, at(21))).toEqual([]);
  });

  it("gives overlapping events separate rows and reuses free rows", () => {
    const segments = layoutDays(eventSpans([
      event("a", at(8), at(11), true),
      event("b", at(9), at(10), true),
      event("c", at(11), at(12), true),
    ]), at(7));
    expect(segments.map(({ item, row }) => [item.event.id, row])).toEqual([["a", 0], ["b", 1], ["c", 0]]);
  });

  it("handles an event lasting many years", () => {
    const spans = eventSpans([event("era", new Date(1900, 0, 1), new Date(2200, 0, 1), true)]);
    expect(layoutDays(spans, at(7))).toMatchObject([{ column: 0, columns: 7, row: 0, continuesBefore: true, continuesAfter: true }]);
  });

  it("lays out a single day", () => {
    const spans = eventSpans([event("trip", at(9), at(12), true)]);
    expect(layoutDays(spans, at(10), 1)).toMatchObject([{ column: 0, columns: 1, continuesBefore: true, continuesAfter: true }]);
  });

  describe("in a time zone with daylight saving", () => {
    const timeZone = process.env.TZ;
    afterEach(() => {
      if (timeZone === undefined) delete process.env.TZ;
      else process.env.TZ = timeZone;
    });

    it("keeps calendar days across the change", () => {
      process.env.TZ = "America/New_York";
      const march = (date: number) => new Date(2026, 2, date);
      expect(march(7).getTimezoneOffset()).not.toBe(march(9).getTimezoneOffset());
      const spans = eventSpans([event("trip", march(7), march(10), true)]);
      expect(spans[0]).toMatchObject({ first: march(7), last: march(9) });
      expect(layoutDays(spans, march(8))).toMatchObject([{ column: 0, columns: 2 }]);
    });
  });
});

it("moves long timed events to the all-day row", () => {
  expect(fillsDays(only(event("day", at(10, 9), at(11, 9))))).toBe(true);
  expect(fillsDays(only(event("almost", at(10, 9), at(11, 8, 59))))).toBe(false);
  expect(fillsDays(only(event("holiday", at(10), undefined, true)))).toBe(true);
});

describe("layoutTimes", () => {
  const blocks = (date: Date, ...events: CalendarEvent[]) => layoutTimes(eventSpans(events), date, 30)
    .map(({ item, ...block }) => ({ id: item.event.id, ...block }));

  it("places events by clock time", () => {
    expect(blocks(at(10), event("a", at(10, 9), at(10, 10, 30)))).toEqual([{ id: "a", start: 540, end: 630, column: 0, columns: 1 }]);
  });

  it("splits an event at midnight", () => {
    const shift = event("shift", at(10, 22), at(11, 1));
    expect(blocks(at(10), shift)).toMatchObject([{ start: 1320, end: 1440 }]);
    expect(blocks(at(11), shift)).toMatchObject([{ start: 0, end: 60 }]);
  });

  it("ends at midnight without touching the next day", () => {
    const party = event("party", at(10, 22), at(11));
    expect(blocks(at(10), party)).toMatchObject([{ start: 1320, end: 1440 }]);
    expect(blocks(at(11), party)).toEqual([]);
  });

  it("shares width between overlapping events", () => {
    expect(blocks(at(10),
      event("a", at(10, 9), at(10, 11)),
      event("b", at(10, 10), at(10, 12)),
      event("c", at(10, 11), at(10, 12)),
      event("d", at(10, 13), at(10, 14)),
    )).toMatchObject([
      { id: "a", column: 0, columns: 2 },
      { id: "b", column: 1, columns: 2 },
      { id: "c", column: 0, columns: 2 },
      { id: "d", column: 0, columns: 1 },
    ]);
  });

  it("counts the minimum height as overlap", () => {
    expect(blocks(at(10), event("a", at(10, 9)), event("b", at(10, 9, 10), at(10, 10))))
      .toMatchObject([{ start: 540, end: 570, columns: 2 }, { column: 1, columns: 2 }]);
  });

  it("keeps a late event inside the day", () => {
    expect(blocks(at(10), event("late", at(10, 23, 50)))).toMatchObject([{ start: 1410, end: 1440 }]);
  });

  it("leaves out events in the all-day row", () => {
    expect(blocks(at(10), event("holiday", at(10), undefined, true), event("day", at(10, 9), at(11, 9)))).toEqual([]);
  });
});
