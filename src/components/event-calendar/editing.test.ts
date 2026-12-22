import { describe, expect, it } from "vitest";
import {
  applyDraft, createEvent, draftErrors, draftOf, eventRef, findEvent, formatDuration, moveStart, newDraft, proposedStart, setAllDay,
} from "./editing";
import type { CalendarEvent } from "./layout";

const at = (date: number, hour = 0, minute = 0, second = 0) => new Date(2026, 5, date, hour, minute, second);
const event = (values: Partial<CalendarEvent> = {}) => ({ id: "a", title: "Standup", start: at(10, 9, 5), end: at(10, 10, 30), room: "Blue", ...values });
const draft = draftOf(event());

describe("matching", () => {
  it("finds an event by object, then by id and position", () => {
    const [first, second] = [event(), event({ title: "Second" })];
    const ref = eventRef([first, second], second);
    expect(findEvent([second, first], ref)).toBe(second);
    const replaced = [{ ...first }, { ...second }];
    expect(findEvent(replaced, ref)).toBe(replaced[1]);
  });

  it("treats a shared id as gone when its count changes", () => {
    const [first, second] = [event(), event()];
    const ref = eventRef([first, second], first);
    expect(findEvent([{ ...second }], ref)).toBeUndefined();
    expect(findEvent([first], ref)).toBe(first);
  });
});

describe("drafts", () => {
  it("reads an event", () => {
    expect(draft).toEqual({
      title: "Standup", allDay: false, tone: "neutral",
      startDate: "2026-06-10", startTime: "09:05", endDate: "2026-06-10", endTime: "10:30",
    });
  });

  it("shows the last covered day for all-day events", () => {
    expect(draftOf(event({ start: at(10), end: at(13), allDay: true }))).toMatchObject({ startDate: "2026-06-10", endDate: "2026-06-12" });
  });

  it("proposes a start", () => {
    expect(proposedStart(at(10), at(10, 9, 20))).toEqual(at(10, 10));
    expect(proposedStart(at(10), at(10, 23, 10))).toEqual(at(10, 23));
    expect(proposedStart(at(11), at(10, 9, 20))).toEqual(at(11, 9));
    expect(newDraft(at(10, 23), false)).toMatchObject({ startTime: "23:00", endDate: "2026-06-11", endTime: "00:00" });
    expect(newDraft(at(10), true)).toMatchObject({ allDay: true, startDate: "2026-06-10", endDate: "2026-06-10" });
  });

  it("moves the end with the start", () => {
    const from9 = draftOf(event({ start: at(10, 9) }));
    expect(moveStart(from9, { startTime: "23:00" })).toMatchObject({ startTime: "23:00", endDate: "2026-06-11", endTime: "00:30" });
    expect(moveStart({ ...from9, endDate: "", endTime: "" }, { startTime: "23:00" })).toMatchObject({ endDate: "", endTime: "" });
    expect(moveStart(from9, { startDate: "" })).toMatchObject({ startDate: "", endDate: "2026-06-10", endTime: "10:30" });
    const allDay = draftOf(event({ start: at(10), end: at(13), allDay: true }));
    expect(moveStart(allDay, { startDate: "2026-06-20" })).toMatchObject({ endDate: "2026-06-22" });
  });

  it("keeps times when All day is turned on and off", () => {
    expect(setAllDay(setAllDay(draft, true), false)).toEqual(draft);
    const holiday = draftOf(event({ start: at(10), end: undefined, allDay: true }));
    expect(setAllDay(holiday, false)).toMatchObject({ startTime: "09:00", endDate: "2026-06-10", endTime: "10:00" });
  });

  it("does not add a day when an event ends at midnight", () => {
    const late = draftOf(event({ start: at(10, 22), end: at(11) }));
    expect(setAllDay(late, true)).toMatchObject({ startDate: "2026-06-10", endDate: "2026-06-10" });
    expect(setAllDay(setAllDay(late, true), false)).toEqual(late);
  });

  it("accepts times nobody changed", () => {
    const short = draftOf(event({ start: at(10, 10, 0, 5), end: at(10, 10, 0, 45) }));
    expect(draftErrors({ ...short, title: "Call" }, short)).toEqual({});
    expect(draftErrors({ ...short, endTime: "09:00" }, short)).toEqual({ end: "endBeforeStart" });
  });

  it("reports errors", () => {
    expect(draftErrors(draft)).toEqual({});
    expect(draftErrors({ ...draft, title: "  " })).toEqual({ title: "titleRequired" });
    expect(draftErrors({ ...draft, startDate: "" })).toEqual({ start: "invalidDate" });
    expect(draftErrors({ ...draft, startTime: "" })).toEqual({ start: "invalidDate" });
    expect(draftErrors({ ...draft, endTime: "" })).toEqual({ end: "endIncomplete" });
    expect(draftErrors({ ...draft, endDate: "", endTime: "" })).toEqual({});
    expect(draftErrors({ ...draft, endTime: "09:05" })).toEqual({ end: "endBeforeStart" });
    expect(draftErrors({ ...draft, endDate: "2026-06-09" })).toEqual({ end: "endBeforeStart" });
    expect(draftErrors({ ...draft, allDay: true })).toEqual({});
    expect(draftErrors({ ...draft, allDay: true, endDate: "2026-06-09" })).toEqual({ end: "endBeforeStart" });
  });
});

describe("applying a draft", () => {
  it.each([
    ["seconds", at(10, 9, 5, 42), at(10, 10, 30, 7)],
    ["a late start", at(10, 23, 30), undefined],
    ["midnight", at(10, 22), at(11, 1)],
  ])("keeps what was not changed with %s", (_, start, end) => {
    const original = event({ start, end });
    const initial = draftOf(original);
    const result = applyDraft(original, initial, { ...initial, title: " Sync " });
    expect(result).toEqual({ ...original, title: "Sync" });
    expect(result.start).toBe(start);
    expect(result.end).toBe(end);
  });

  it("applies changes", () => {
    const original = event();
    expect(applyDraft(original, draft, { ...draft, tone: "teal", endTime: "11:00" })).toEqual({ ...original, tone: "teal", end: at(10, 11) });
    expect(applyDraft(original, draft, { ...draft, endDate: "", endTime: "" }).end).toBeUndefined();
    expect(applyDraft(original, draft, { ...setAllDay(draft, true), endDate: "2026-06-12" }))
      .toMatchObject({ allDay: true, start: at(10), end: at(13) });
  });

  it("applies only changed fields to newer data", () => {
    const newer = event({ title: "Renamed", start: at(12, 9) });
    expect(applyDraft(newer, draft, { ...draft, tone: "teal" })).toEqual({ ...newer, tone: "teal" });
  });

  it("never mixes changed times with newer ones", () => {
    const newer = event({ start: at(10, 17), end: at(10, 18), title: "Renamed" });
    expect(applyDraft(newer, draft, { ...draft, endTime: "11:00" })).toEqual({ ...newer, start: at(10, 9, 5), end: at(10, 11) });
    expect(applyDraft({ ...newer, allDay: true }, draft, { ...draft, endTime: "11:00" }).allDay).toBe(false);
  });

  it("creates an event", () => {
    expect(createEvent({ ...newDraft(at(10), true), title: " Trip " }, "new"))
      .toEqual({ id: "new", title: "Trip", start: at(10), end: at(11), allDay: true, tone: "neutral" });
  });
});

it("formats durations", () => {
  expect(formatDuration(at(10, 9), at(10, 10), "en-US")).toBe("1 hr");
  expect(formatDuration(at(10, 9), at(10, 10, 30), "en-US")).toBe("1 hr 30 min");
  expect(formatDuration(at(10), at(12), "en-US")).toBe("2 days");
});
