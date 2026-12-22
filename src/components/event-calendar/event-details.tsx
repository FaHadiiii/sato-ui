import { RiCalendarLine, RiDeleteBinLine, RiFileCopyLine, RiPencilLine, RiTimeLine } from "@remixicon/react";
import { cn } from "../../lib/cn";
import { day, sameDay } from "../../lib/date";
import { Button } from "../button";
import { formatDuration } from "./editing";
import { dotTones, type CalendarFormats } from "./event-item";
import { eventSpans, type CalendarEvent } from "./layout";
import type { EventCalendarEditingLabels } from "./event-editor";

export function EventTitle({ event }: { event: CalendarEvent }) {
  return (
    <span className="flex min-w-0 items-start gap-2.5 text-base font-semibold">
      <span aria-hidden="true" className={cn("mx-0.5 mt-1.5 size-3 shrink-0 rounded-sato-sm", dotTones[event.tone ?? "neutral"])} />
      <span dir="auto" className="min-w-0 break-words">{event.title}</span>
    </span>
  );
}

/** Counts calendar days, which are not always 24 hours long. */
const formatDays = (first: Date, last: Date, locale?: string) =>
  new Intl.NumberFormat(locale, { style: "unit", unit: "day" }).format(Math.round((+day(last, 1) - +first) / 86_400_000));

function describe(event: CalendarEvent, { fullDate, rangeDate, rangeDateTime, time }: CalendarFormats, allDay: string, locale?: string) {
  const { first, last, end } = eventSpans([event])[0];
  if (event.allDay) {
    return +first === +last ? [fullDate.format(first), allDay]
      : [rangeDate.formatRange(first, last), `${allDay} · ${formatDays(first, last, locale)}`];
  }
  if (!end) return [fullDate.format(first), time.format(event.start)];
  const duration = formatDuration(event.start, end, locale);
  if (+first !== +last) return [rangeDateTime.formatRange(event.start, end), duration];
  // formatRange adds both dates when the end is midnight, on the next calendar day.
  const times = sameDay(end, first) ? time.formatRange(event.start, end) : `${time.format(event.start)} – ${time.format(end)}`;
  return [fullDate.format(first), `${times} · ${duration}`];
}

interface EventDetailsProps {
  event: CalendarEvent;
  formats: CalendarFormats;
  allDay: string;
  locale?: string;
  labels: Required<EventCalendarEditingLabels>;
  pending: boolean;
  error?: string;
  onEdit?: () => void;
  onDuplicate?: () => void;
  onDelete?: () => void;
}

export function EventDetails({ event, formats, allDay, locale, labels, pending, error, onEdit, onDuplicate, onDelete }: EventDetailsProps) {
  const [date, detail] = describe(event, formats, allDay, locale);
  // bdi keeps "9:00 – 10:00 AM" in order when the page and the locale read in different directions.
  return <>
    <div data-calendar-when="" className="grid gap-2 text-sm text-sato-ink [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-sato-ink-subtle">
      <p className="flex gap-2.5"><RiCalendarLine aria-hidden="true" /><bdi>{date}</bdi></p>
      <p className="flex gap-2.5"><RiTimeLine aria-hidden="true" /><bdi className="tabular-nums">{detail}</bdi></p>
    </div>
    {error && <p role="alert" className="mt-3 text-xs text-sato-danger">{error}</p>}
    {(onEdit || onDuplicate || onDelete) && (
      <div className="-mx-3 mt-3 -mb-3 flex flex-wrap items-center justify-end gap-2 border-t border-sato-hairline p-2">
        {onDelete && <Button size="sm" variant="ghost" className="me-auto text-sato-danger" disabled={pending} onClick={onDelete}><RiDeleteBinLine aria-hidden="true" />{labels.delete}</Button>}
        {onDuplicate && <Button size="sm" variant="secondary" disabled={pending} onClick={onDuplicate}><RiFileCopyLine aria-hidden="true" />{labels.duplicate}</Button>}
        {onEdit && <Button size="sm" disabled={pending} onClick={onEdit}><RiPencilLine aria-hidden="true" />{labels.edit}</Button>}
      </div>
    )}
  </>;
}
