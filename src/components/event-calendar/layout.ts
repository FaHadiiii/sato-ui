import { day } from "../../lib/date";

export type CalendarEventTone = "neutral" | "info" | "success" | "warning" | "danger" | "teal" | "purple";

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  /** Exclusive: an all-day event ending June 13 last covers June 12. */
  end?: Date;
  allDay?: boolean;
  tone?: CalendarEventTone;
}

export interface EventSpan<E extends CalendarEvent> {
  /** Unique even when events share an id. */
  key: string;
  event: E;
  /** Set only when the event ends after it starts. */
  end?: Date;
  /** First and last covered days, both inclusive and at local midnight. */
  first: Date;
  last: Date;
}

export interface WeekSegment<E extends CalendarEvent> {
  item: EventSpan<E>;
  column: number;
  columns: number;
  row: number;
  continuesBefore: boolean;
  continuesAfter: boolean;
}

export function eventSpans<E extends CalendarEvent>(events: readonly E[]): EventSpan<E>[] {
  const seen = new Map<string, number>();
  return events
    .filter((event) => !Number.isNaN(+event.start))
    .map((event) => {
      const count = seen.get(event.id) ?? 0;
      seen.set(event.id, count + 1);
      const key = `${event.id}-${count}`;
      const first = day(event.start);
      const start = event.allDay ? first : event.start;
      const end = event.end && (event.allDay ? day(event.end) : event.end);
      if (!end || !(+end > +start)) return { key, event, first, last: first };
      return { key, event, end, first, last: day(new Date(+end - 1)) };
    })
    .sort((a, b) =>
      +a.first - +b.first
      || +b.last - +a.last
      || Number(b.event.allDay ?? false) - Number(a.event.allDay ?? false)
      || +a.event.start - +b.event.start);
}

export function spansOnDay<E extends CalendarEvent>(spans: readonly EventSpan<E>[], date: Date) {
  return spans.filter(({ first, last }) => +first <= +date && +last >= +date);
}

export function layoutWeek<E extends CalendarEvent>(spans: readonly EventSpan<E>[], weekStart: Date): WeekSegment<E>[] {
  const weekEnd = day(weekStart, 6);
  // Rounding absorbs the hour gained or lost when daylight saving changes.
  const columnOf = (date: Date) => Math.round((+date - +weekStart) / 86_400_000);
  // Spans arrive ordered by start, so a row is free once its last segment has ended.
  const rowEnds: number[] = [];

  return spans
    .filter(({ first, last }) => +first <= +weekEnd && +last >= +weekStart)
    .map((item) => {
      const continuesBefore = +item.first < +weekStart;
      const continuesAfter = +item.last > +weekEnd;
      const column = continuesBefore ? 0 : columnOf(item.first);
      const lastColumn = continuesAfter ? 6 : columnOf(item.last);
      const free = rowEnds.findIndex((end) => end < column);
      const row = free === -1 ? rowEnds.length : free;
      rowEnds[row] = lastColumn;
      return { item, column, columns: lastColumn - column + 1, row, continuesBefore, continuesAfter };
    });
}
