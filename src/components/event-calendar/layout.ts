import { day, sameDay } from "../../lib/date";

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

export function layoutDays<E extends CalendarEvent>(spans: readonly EventSpan<E>[], start: Date, count = 7): WeekSegment<E>[] {
  const end = day(start, count - 1);
  // Rounding absorbs the hour gained or lost when daylight saving changes.
  const columnOf = (date: Date) => Math.round((+date - +start) / 86_400_000);
  // Spans arrive ordered by start, so a row is free once its last segment has ended.
  const rowEnds: number[] = [];

  return spans
    .filter(({ first, last }) => +first <= +end && +last >= +start)
    .map((item) => {
      const continuesBefore = +item.first < +start;
      const continuesAfter = +item.last > +end;
      const column = continuesBefore ? 0 : columnOf(item.first);
      const lastColumn = continuesAfter ? count - 1 : columnOf(item.last);
      const free = rowEnds.findIndex((rowEnd) => rowEnd < column);
      const row = free === -1 ? rowEnds.length : free;
      rowEnds[row] = lastColumn;
      return { item, column, columns: lastColumn - column + 1, row, continuesBefore, continuesAfter };
    });
}

export const minutesInDay = 1440;

/** Whether an event belongs in the all-day row rather than at a time of day. */
export function fillsDays<E extends CalendarEvent>({ event, end }: EventSpan<E>) {
  return !!event.allDay || (end != null && +end - +event.start >= minutesInDay * 60_000);
}

export interface TimedBlock<E extends CalendarEvent> {
  item: EventSpan<E>;
  /** Drawn position in clock minutes from midnight. */
  start: number;
  end: number;
  column: number;
  /** Shared by every block in the same overlapping group. */
  columns: number;
}

export function layoutTimes<E extends CalendarEvent>(spans: readonly EventSpan<E>[], date: Date, minMinutes: number): TimedBlock<E>[] {
  const minutes = (time: Date) => time.getHours() * 60 + time.getMinutes();
  const blocks = spansOnDay(spans, date)
    .filter((item) => !fillsDays(item))
    .map((item) => {
      const start = +item.first < +date ? 0 : Math.min(minutes(item.event.start), minutesInDay - minMinutes);
      const end = !item.end ? start : sameDay(item.end, date) ? minutes(item.end) : minutesInDay;
      return { item, start, end: Math.max(end, start + minMinutes), column: 0, columns: 1 };
    })
    .sort((a, b) => a.start - b.start || b.end - a.end);

  let group: TimedBlock<E>[] = [];
  let columnEnds: number[] = [];
  for (const block of blocks) {
    if (columnEnds.every((end) => end <= block.start)) {
      group = [];
      columnEnds = [];
    }
    const free = columnEnds.findIndex((end) => end <= block.start);
    block.column = free === -1 ? columnEnds.length : free;
    columnEnds[block.column] = block.end;
    group.push(block);
    for (const member of group) member.columns = columnEnds.length;
  }
  return blocks;
}
