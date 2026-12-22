import { RiDeleteBinLine, RiFileCopyLine, RiPencilLine } from "@remixicon/react";
import { cn } from "../../lib/cn";
import { sameDay } from "../../lib/date";
import { Button } from "../button";
import { formatDuration } from "./editing";
import { dotTones, type CalendarFormats } from "./event-item";
import { eventSpans, type CalendarEvent } from "./layout";
import type { EventCalendarEditingLabels } from "./event-editor";

export function EventTitle({ event }: { event: CalendarEvent }) {
  return (
    <span className="flex min-w-0 items-start gap-2 text-base font-semibold">
      <span aria-hidden="true" className={cn("mt-1.5 size-3 shrink-0 rounded-sato-sm", dotTones[event.tone ?? "neutral"])} />
      <span dir="auto" className="min-w-0 break-words">{event.title}</span>
    </span>
  );
}

function describe(event: CalendarEvent, { fullDate, fullDateTime, time }: CalendarFormats, allDay: string, locale?: string) {
  const { first, last, end } = eventSpans([event])[0];
  if (event.allDay) return [fullDate.formatRange(first, last), allDay];
  if (!end) return [fullDate.format(first), time.format(event.start)];
  const duration = formatDuration(event.start, end, locale);
  if (+first !== +last) return [fullDateTime.formatRange(event.start, end) + ` · ${duration}`];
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
  return <>
    <div data-calendar-when="" className="text-sm">
      <p className="text-sato-ink">{date}</p>
      {detail && <p className="text-sato-ink-subtle">{detail}</p>}
    </div>
    {error && <p role="alert" className="mt-2 text-xs text-sato-danger">{error}</p>}
    {(onEdit || onDuplicate || onDelete) && (
      <div className="mt-3 flex flex-wrap gap-2 border-t border-sato-hairline pt-3">
        {onEdit && <Button size="sm" variant="secondary" disabled={pending} onClick={onEdit}><RiPencilLine aria-hidden="true" />{labels.edit}</Button>}
        {onDuplicate && <Button size="sm" variant="secondary" disabled={pending} onClick={onDuplicate}><RiFileCopyLine aria-hidden="true" />{labels.duplicate}</Button>}
        {onDelete && <Button size="sm" variant="ghost" className="ms-auto text-sato-danger" disabled={pending} onClick={onDelete}><RiDeleteBinLine aria-hidden="true" />{labels.delete}</Button>}
      </div>
    )}
  </>;
}
