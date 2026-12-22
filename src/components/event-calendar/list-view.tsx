import * as React from "react";
import { changeMonth, day, monthStart } from "../../lib/date";
import { Empty } from "../empty";
import { DayEvents, eventsByDay, type CalendarContext } from "./event-item";
import type { CalendarEvent } from "./layout";

export function ListView<E extends CalendarEvent>({ context }: { context: CalendarContext<E> }) {
  const { spans, today, labels, formats } = context;
  const id = React.useId();
  const month = monthStart(context.date);
  const dayCount = day(changeMonth(month, 1), -1).getDate();
  const days = Array.from({ length: dayCount }, (_, index) => day(month, index))
    .map((date) => ({ date, items: eventsByDay(spans, date, formats) }))
    .filter(({ items }) => items.length > 0);
  return (
    <div role="group" aria-label={context.ariaLabel} aria-labelledby={context.labelledBy} className="border-t border-sato-hairline">
      {days.length === 0 && <div className="p-3"><Empty heading={labels.empty} /></div>}
      {days.map(({ date, items }) => {
        const headingId = `${id}-${date.getDate()}`;
        return (
          <section key={+date} aria-labelledby={headingId} className="not-first:border-t not-first:border-sato-hairline">
            <h3 id={headingId} aria-current={+date === +today ? "date" : undefined}
              className="bg-sato-recessed px-3 py-1.5 text-xs font-medium text-sato-ink-subtle aria-[current=date]:text-sato-ink-strong">{formats.fullDate.format(date)}</h3>
            <DayEvents context={context} date={date} items={items} />
          </section>
        );
      })}
    </div>
  );
}
