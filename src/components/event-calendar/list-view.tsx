import * as React from "react";
import { cn } from "../../lib/cn";
import { changeMonth, day, monthStart } from "../../lib/date";
import { Empty } from "../empty";
import { formatDuration } from "./editing";
import { CalendarItem, dotTones, eventName, eventsByDay, type CalendarContext } from "./event-item";
import type { CalendarEvent, EventSpan } from "./layout";

// Rounding absorbs the hour gained or lost when daylight saving changes.
const daysBetween = (from: Date, to: Date) => Math.round((+to - +from) / 86_400_000);

interface ListViewProps<E extends CalendarEvent> {
  context: CalendarContext<E>;
  locale?: string;
}

export function ListView<E extends CalendarEvent>({ context, locale }: ListViewProps<E>) {
  const { spans, today, narrow, labels, formats, openEvent, renderEvent, view } = context;
  const id = React.useId();
  const month = monthStart(context.date);
  const dayCount = day(changeMonth(month, 1), -1).getDate();
  const days = Array.from({ length: dayCount }, (_, index) => day(month, index))
    .map((date) => ({ date, items: eventsByDay(spans, date, formats) }))
    .filter(({ items }) => items.length > 0);

  function extent({ event, first, last, end }: EventSpan<E>, date: Date) {
    if (+first !== +last) return labels.dayOf(daysBetween(first, date) + 1, daysBetween(first, last) + 1);
    return end && !event.allDay ? formatDuration(event.start, end, locale) : "";
  }

  return (
    <div role="group" aria-label={context.ariaLabel} aria-labelledby={context.labelledBy} className="border-t border-sato-hairline">
      {days.length === 0 && <div className="p-3"><Empty heading={labels.empty} /></div>}
      {days.map(({ date, items }) => {
        const headingId = `${id}-${date.getDate()}`;
        const isToday = +date === +today;
        return (
          <section key={+date} aria-labelledby={headingId} className="flex not-first:border-t not-first:border-sato-hairline">
            <h3 id={headingId} aria-current={isToday ? "date" : undefined} className="sr-only">{formats.fullDate.format(date)}</h3>
            <div aria-hidden="true" className={cn("flex shrink-0 flex-col items-center gap-0.5 border-e border-sato-hairline bg-sato-recessed py-2.5", narrow ? "w-14" : "w-20")}>
              <span className="text-xs text-sato-ink-subtle">{formats.shortWeekday.format(date)}</span>
              <span className={cn(
                "inline-flex h-7 min-w-7 items-center justify-center rounded-sato-control px-1 text-base font-semibold tabular-nums",
                isToday ? "bg-sato-accent text-sato-accent-ink" : "text-sato-ink-strong",
              )}>{formats.day.format(date)}</span>
            </div>
            <ul className="flex min-w-0 flex-1 flex-col justify-center gap-0.5 p-1.5">
              {items.map(({ item, when }) => {
                const { event } = item;
                const detail = extent(item, date);
                return (
                  <li key={item.key}>
                    <CalendarItem name={eventName(item, formats)} onClick={openEvent && ((click) => openEvent(event, click.currentTarget))}
                      className={cn("block w-full rounded-sato-control px-2 py-1.5", openEvent && "hover:bg-sato-tint")}>
                      {renderEvent ? renderEvent(event, { view }) : <>
                        <span className={cn("me-3 w-1 shrink-0 self-stretch rounded-full", dotTones[event.tone ?? "neutral"])} />
                        <span className={cn("flex min-w-0 flex-1", narrow ? "flex-col" : "items-center")}>
                          <span className={cn("shrink-0 tabular-nums text-sato-ink-subtle", narrow ? "text-xs" : "w-44")}><bdi>{when ?? labels.allDay}</bdi></span>
                          <span dir="auto" className="truncate font-medium text-sato-ink-strong">{event.title}</span>
                        </span>
                        {detail && <span className="ms-3 shrink-0 text-xs tabular-nums text-sato-ink-subtle"><bdi>{detail}</bdi></span>}
                      </>}
                    </CalendarItem>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
