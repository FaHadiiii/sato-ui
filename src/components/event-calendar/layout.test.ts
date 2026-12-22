import { afterEach, describe, expect, it } from "vitest";
import { eventSpans, layoutWeek, type CalendarEvent } from "./layout";

const at = (date: number, hour = 0) => new Date(2026, 5, date, hour);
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

describe("layoutWeek", () => {
  it("splits an event at the week boundary", () => {
    const spans = eventSpans([event("offsite", at(12), at(16), true)]);
    expect(layoutWeek(spans, at(7))).toMatchObject([{ column: 5, columns: 2, continuesBefore: false, continuesAfter: true }]);
    expect(layoutWeek(spans, at(14))).toMatchObject([{ column: 0, columns: 2, continuesBefore: true, continuesAfter: false }]);
    expect(layoutWeek(spans, at(21))).toEqual([]);
  });

  it("gives overlapping events separate rows and reuses free rows", () => {
    const segments = layoutWeek(eventSpans([
      event("a", at(8), at(11), true),
      event("b", at(9), at(10), true),
      event("c", at(11), at(12), true),
    ]), at(7));
    expect(segments.map(({ item, row }) => [item.event.id, row])).toEqual([["a", 0], ["b", 1], ["c", 0]]);
  });

  it("handles an event lasting many years", () => {
    const spans = eventSpans([event("era", new Date(1900, 0, 1), new Date(2200, 0, 1), true)]);
    expect(layoutWeek(spans, at(7))).toMatchObject([{ column: 0, columns: 7, row: 0, continuesBefore: true, continuesAfter: true }]);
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
      expect(layoutWeek(spans, march(8))).toMatchObject([{ column: 0, columns: 2 }]);
    });
  });
});
