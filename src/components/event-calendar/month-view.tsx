import * as React from "react";
import { cn } from "../../lib/cn";
import { changeMonth, day } from "../../lib/date";
import { EventChip, MoreEvents, rowHeight, useFocusAfterChange, type CalendarContext } from "./event-item";
import { layoutDays, type CalendarEvent, type WeekSegment } from "./layout";

const dateHeight = 2;
const weekdays = [0, 1, 2, 3, 4, 5, 6];

interface MonthViewProps<E extends CalendarEvent> {
  context: CalendarContext<E>;
  /** First day shown, and the day after the last. */
  start: Date;
  end: Date;
}

export function MonthView<E extends CalendarEvent>({ context, start, end }: MonthViewProps<E>) {
  const { spans, date: selected, today, formats, weekStartsOn, visibleRows, selectDate, onDateClick } = context;
  const grid = React.useRef<HTMLTableElement>(null);
  // Arrow keys move focus without selecting. A new selection takes focus back.
  const [focus, setFocus] = React.useState({ day: selected, selected: +selected });
  const activeDay = focus.selected === +selected ? focus.day : selected;
  const focusOn = useFocusAfterChange(grid, '[data-calendar-day][tabindex="0"]', +activeDay);
  const weeks: Date[] = [];
  for (let week = start; +week < +end; week = day(week, 7)) weeks.push(week);

  const inMonth = (date: Date) => date.getMonth() === selected.getMonth();

  function onDayKey(event: React.KeyboardEvent, date: Date) {
    const weekdayIndex = (date.getDay() - weekStartsOn + 7) % 7;
    let next: Date;
    switch (event.key) {
      case "ArrowLeft": next = day(date, -1); break;
      case "ArrowRight": next = day(date, 1); break;
      case "ArrowUp": next = day(date, -7); break;
      case "ArrowDown": next = day(date, 7); break;
      case "Home": next = day(date, -weekdayIndex); break;
      case "End": next = day(date, 6 - weekdayIndex); break;
      case "PageUp": next = changeMonth(date, event.shiftKey ? -12 : -1); break;
      case "PageDown": next = changeMonth(date, event.shiftKey ? 12 : 1); break;
      default: return;
    }
    event.preventDefault();
    focusOn(+next);
    if (inMonth(next) && next.getFullYear() === selected.getFullYear()) setFocus({ day: next, selected: +selected });
    else selectDate(next);
  }

  function onDayClick(event: React.MouseEvent<HTMLElement>, date: Date) {
    const target = event.target as Element;
    // React also bubbles clicks from popovers portaled out of this cell.
    if (!event.currentTarget.contains(target) || target.closest("[data-calendar-item]")) return;
    // Selecting a day outside the month moves its button to another cell.
    focusOn(+date);
    if (inMonth(date)) setFocus({ day: date, selected: +selected });
    selectDate(date);
    onDateClick?.(date, { allDay: true });
  }

  function renderDay(date: Date, column: number, segments: WeekSegment<E>[]) {
    const shownDays = ({ columns }: WeekSegment<E>) => Array.from({ length: columns }, (_, index) => day(date, index));
    const hidden = segments.filter((segment) => segment.row >= visibleRows
      && segment.column <= column && column < segment.column + segment.columns).length;
    const rows = Math.min(visibleRows + 1, Math.max(4, ...segments.map(({ row }) => row + 1)));
    const isToday = +date === +today;
    const dayClassName = cn(
      "inline-flex h-6 min-w-6 cursor-pointer items-center justify-center rounded-sato-control px-1 text-xs font-medium tabular-nums",
      "outline-none focus-visible:ring-2 focus-visible:ring-sato-focus",
      !inMonth(date) && "text-sato-ink-subtle",
      +date === +selected && "ring-1 ring-sato-focus",
      isToday ? "bg-sato-accent text-sato-accent-ink" : "hover:bg-sato-tint",
    );
    return (
      <td key={column} role="gridcell"
        aria-selected={+date === +selected} onClick={(event) => onDayClick(event, date)}
        className={cn("relative cursor-pointer border-t border-sato-hairline p-0 align-top not-first:border-s", !inMonth(date) && "bg-sato-recessed")}
        style={{ height: `${dateHeight + rows * rowHeight}rem` }}>
        <div className="flex p-1">
          <button type="button" data-calendar-day="" aria-current={isToday ? "date" : undefined} aria-label={formats.fullDate.format(date)}
            tabIndex={+activeDay === +date ? 0 : -1} onKeyDown={(event) => onDayKey(event, date)} className={dayClassName}>
            {formats.day.format(date)}
          </button>
        </div>
        {segments.map((segment) => segment.column === column && segment.row < visibleRows
          && <EventChip key={segment.item.key} context={context} segment={segment} offset={dateHeight}
            className={shownDays(segment).every((shown) => !inMonth(shown)) ? "opacity-60" : undefined} />)}
        {hidden > 0 && <MoreEvents context={context} date={date} count={hidden} offset={dateHeight} />}
      </td>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table ref={grid} role="grid" aria-label={context.ariaLabel} aria-labelledby={context.labelledBy}
        className="w-full min-w-[40rem] table-fixed border-separate border-spacing-0">
        <thead><tr>
          {weekdays.map((offset) => {
            const date = day(start, offset);
            return <th key={offset} scope="col" abbr={formats.longWeekday.format(date)}
              className="border-t border-sato-hairline px-2 py-1.5 text-center not-first:border-s text-xs font-normal text-sato-ink-subtle">{formats.shortWeekday.format(date)}</th>;
          })}
        </tr></thead>
        <tbody>
          {weeks.map((week, index) => {
            const segments = layoutDays(spans, week);
            return <tr key={index}>{weekdays.map((column) => renderDay(day(week, column), column, segments))}</tr>;
          })}
        </tbody>
      </table>
    </div>
  );
}
