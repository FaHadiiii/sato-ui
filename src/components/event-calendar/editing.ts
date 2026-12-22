import { day, sameDay } from "../../lib/date";
import type { CalendarEvent, CalendarEventTone } from "./layout";

/** An event and its position among events sharing its id. */
export interface EventRef<E extends CalendarEvent> {
  event: E;
  index: number;
  count: number;
}

export function eventRef<E extends CalendarEvent>(events: readonly E[], event: E): EventRef<E> {
  const same = events.filter(({ id }) => id === event.id);
  return { event, index: same.indexOf(event), count: same.length };
}

/** Finds an event after an app replaces its data. A shared id is ambiguous once the number of events with it changes. */
export function findEvent<E extends CalendarEvent>(events: readonly E[], { event, index, count }: EventRef<E>): E | undefined {
  if (events.includes(event)) return event;
  const same = events.filter(({ id }) => id === event.id);
  return same.length === count ? same[index] : undefined;
}

/** Form values as native inputs hold them: dates as YYYY-MM-DD, times as HH:MM, or "" when empty. */
export interface EventDraft {
  title: string;
  allDay: boolean;
  tone: CalendarEventTone;
  startDate: string;
  startTime: string;
  /** For all-day events, the last covered day. */
  endDate: string;
  endTime: string;
}

export type DraftError = "titleRequired" | "invalidDate" | "endIncomplete" | "endBeforeStart";
export type DraftErrors = Partial<Record<"title" | "start" | "end", DraftError>>;

const pad = (value: number, length = 2) => String(value).padStart(length, "0");
const dateValue = (date: Date) => `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const timeValue = (date: Date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`;

function parse(date: string, time = "00:00") {
  if (!date || !time) return undefined;
  const [year, month, dayOfMonth] = date.split("-").map(Number);
  const [hours, minutes] = time.split(":").map(Number);
  const result = new Date(2000, 0, 1);
  // The Date constructor reads years below 100 as 19xx.
  result.setFullYear(year, month - 1, dayOfMonth);
  result.setHours(hours, minutes);
  return Number.isNaN(+result) ? undefined : result;
}

export function draftOf({ title, allDay = false, tone = "neutral", start, end }: CalendarEvent): EventDraft {
  const shownEnd = end && +end > +start ? (allDay ? day(end, -1) : end) : undefined;
  return {
    title, allDay, tone,
    startDate: dateValue(start),
    startTime: allDay ? "" : timeValue(start),
    endDate: shownEnd && !(allDay && +shownEnd < +day(start)) ? dateValue(shownEnd) : "",
    endTime: shownEnd && !allDay ? timeValue(shownEnd) : "",
  };
}

export function newDraft(date: Date, allDay: boolean): EventDraft {
  const end = allDay ? day(date, 1) : new Date(date);
  // By the clock, so the hour that repeats when daylight saving ends is not proposed as its own end.
  if (!allDay) end.setHours(end.getHours() + 1);
  return draftOf({ id: "", title: "", start: date, end, allDay });
}

/** The next full hour today, or 9:00 on another day. */
export function proposedStart(date: Date, now: Date) {
  const result = day(date);
  result.setHours(sameDay(now, result) ? Math.min(23, now.getHours() + 1) : 9);
  return result;
}

export function moveStart(draft: EventDraft, change: Partial<Pick<EventDraft, "startDate" | "startTime">>): EventDraft {
  const next = { ...draft, ...change };
  const time = (value: string) => (draft.allDay ? undefined : value);
  const from = parse(draft.startDate, time(draft.startTime));
  const to = parse(next.startDate, time(next.startTime));
  const end = parse(draft.endDate, time(draft.endTime));
  if (!from || !to || !end) return next;
  if (draft.allDay) return { ...next, endDate: dateValue(day(end, Math.round((+to - +from) / 86_400_000))) };
  const movedEnd = new Date(+end + +to - +from);
  return { ...next, endDate: dateValue(movedEnd), endTime: timeValue(movedEnd) };
}

export function setAllDay(draft: EventDraft, allDay: boolean): EventDraft {
  if (allDay === draft.allDay) return draft;
  if (draft.startTime) {
    // An event that ends at midnight does not cover the next day.
    const end = draft.endTime === "00:00" && (!allDay || draft.endDate > draft.startDate) ? parse(draft.endDate) : undefined;
    return { ...draft, allDay, endDate: end ? dateValue(day(end, allDay ? -1 : 1)) : draft.endDate };
  }
  return { ...draft, allDay, startTime: "09:00", endDate: draft.endDate || draft.startDate, endTime: "10:00" };
}

const timeFields = ["allDay", "startDate", "startTime", "endDate", "endTime"] as const;
const sameTimes = (a: EventDraft, b: EventDraft) => timeFields.every((field) => a[field] === b[field]);

/** Times equal to `initial` are not questioned, because inputs cannot show their seconds or repeated hours. */
export function draftErrors(draft: EventDraft, initial?: EventDraft): DraftErrors {
  const errors: DraftErrors = {};
  const { start, end } = draftDates(draft);
  if (!draft.title.trim()) errors.title = "titleRequired";
  if (initial && sameTimes(draft, initial)) return errors;
  if (!start) errors.start = "invalidDate";
  if (!draft.allDay && !draft.endDate !== !draft.endTime) errors.end = "endIncomplete";
  else if (start && end && +end <= +start) errors.end = "endBeforeStart";
  return errors;
}

function draftDates({ allDay, startDate, startTime, endDate, endTime }: EventDraft) {
  const end = parse(endDate, allDay ? undefined : endTime);
  return { start: parse(startDate, allDay ? undefined : startTime), end: end && allDay ? day(end, 1) : end };
}

/**
 * Applies only what changed, so an event keeps its other values, even newer ones.
 * Times are applied together, so a changed end is never paired with a newer start. Expects a draft without errors.
 */
export function applyDraft<T extends CalendarEvent>(event: T, initial: EventDraft, draft: EventDraft): T {
  const result = {
    ...event,
    ...(draft.title !== initial.title && { title: draft.title.trim() }),
    ...(draft.tone !== initial.tone && { tone: draft.tone }),
  };
  if (sameTimes(draft, initial)) return result;
  const { start, end } = draftDates(draft);
  const current = draftOf(event);
  const allDayChanged = draft.allDay !== current.allDay;
  const changed = (date: "startDate" | "endDate", time: "startTime" | "endTime") => allDayChanged
    || draft[date] !== current[date] || (!draft.allDay && draft[time] !== current[time]);
  return {
    ...result,
    ...(allDayChanged && { allDay: draft.allDay }),
    ...(changed("startDate", "startTime") && start && { start }),
    ...(changed("endDate", "endTime") && { end }),
  };
}

export function createEvent(draft: EventDraft, id: string): CalendarEvent {
  const { start, end } = draftDates(draft);
  return { id, title: draft.title.trim(), start: start!, end, allDay: draft.allDay, tone: draft.tone };
}

export function newEventId() {
  // randomUUID is missing on pages served without HTTPS.
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

export function formatDuration(start: Date, end: Date, locale?: string) {
  const minutes = Math.round((+end - +start) / 60_000);
  return ([["day", Math.floor(minutes / 1440)], ["hour", Math.floor((minutes % 1440) / 60)], ["minute", minutes % 60]] as const)
    .filter(([, value]) => value > 0)
    .map(([unit, value]) => new Intl.NumberFormat(locale, { style: "unit", unit }).format(value))
    .join(" ");
}
