import * as React from "react";
import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";
import { cn } from "../../lib/cn";
import { changeMonth, day, monthStart, sameDay } from "../../lib/date";
import { Button } from "../button";
import { ButtonGroup } from "../button-group";
import { Empty } from "../empty";
import { Popover, PopoverClose } from "../popover";
import { eventSpans, layoutWeek, spansOnDay, type CalendarEvent, type CalendarEventTone, type EventSpan, type WeekSegment } from "./layout";

export type EventCalendarView = "month" | "list";

export interface EventCalendarLabels {
  today?: string;
  previousMonth?: string;
  nextMonth?: string;
  view?: string;
  month?: string;
  list?: string;
  allDay?: string;
  more?: (count: number) => string;
  empty?: string;
}

export interface EventCalendarProps<E extends CalendarEvent = CalendarEvent>
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  events: readonly E[];
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  view?: EventCalendarView;
  defaultView?: EventCalendarView;
  onViewChange?: (view: EventCalendarView) => void;
  onEventClick?: (event: E) => void;
  onDateClick?: (date: Date) => void;
  /** Replaces an event's visible content. Must not contain interactive elements. */
  renderEvent?: (event: E, context: { view: EventCalendarView }) => React.ReactNode;
  maxEventsPerDay?: number;
  locale?: string;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  actions?: React.ReactNode;
  labels?: EventCalendarLabels;
}

const defaultLabels: Required<EventCalendarLabels> = {
  today: "Today",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  view: "Calendar view",
  month: "Month",
  list: "List",
  allDay: "All day",
  more: (count) => `+${count} more`,
  empty: "No events this month",
};

const barTones: Record<CalendarEventTone, string> = {
  neutral: "bg-sato-tint text-sato-ink-subtle",
  info: "bg-sato-info-tint text-sato-info",
  success: "bg-sato-success-tint text-sato-success",
  warning: "bg-sato-warning-tint text-sato-warning",
  danger: "bg-sato-danger-tint text-sato-danger",
  teal: "bg-sato-badge-teal-tint text-sato-badge-teal",
  purple: "bg-sato-badge-purple-tint text-sato-badge-purple",
};

const dotTones: Record<CalendarEventTone, string> = {
  neutral: "bg-sato-ink-subtle",
  info: "bg-sato-info",
  success: "bg-sato-success",
  warning: "bg-sato-warning",
  danger: "bg-sato-danger",
  teal: "bg-sato-badge-teal",
  purple: "bg-sato-badge-purple",
};

// Month cells use fixed rem heights so event rows line up without measuring the DOM.
const dateHeight = 2;
const rowHeight = 1.5;
const weeksShown = 6;
const weekdays = [0, 1, 2, 3, 4, 5, 6];

interface CalendarItemProps {
  name: string;
  onClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

function ItemContent({ name, children }: Pick<CalendarItemProps, "name" | "children">) {
  return <>
    <span className="sr-only">{name}</span>
    <span aria-hidden="true" className="flex size-full min-w-0 items-center">{children}</span>
  </>;
}

// Draw the focus ring above the content, which would otherwise paint over an inset ring.
const itemClassName = "relative cursor-pointer text-start outline-none focus-visible:after:absolute focus-visible:after:inset-0 focus-visible:after:rounded-[inherit] focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-sato-focus";

function CalendarItem({ name, onClick, className, style, children }: CalendarItemProps) {
  const content = <ItemContent name={name}>{children}</ItemContent>;
  return onClick ? (
    <button type="button" data-calendar-item="" style={style} onClick={onClick}
      className={cn(itemClassName, className)}>
      {content}
    </button>
  ) : <div data-calendar-item="" style={style} className={cn("relative", className)}>{content}</div>;
}

function EventCalendarRoot<E extends CalendarEvent>(
  {
    events, month: controlledMonth, defaultMonth, onMonthChange, view: controlledView, defaultView = "month", onViewChange,
    onEventClick, onDateClick, renderEvent, maxEventsPerDay = 3, locale, weekStartsOn = 0, actions, labels: customLabels,
    className, "aria-label": ariaLabel, "aria-labelledby": labelledBy, ...props
  }: EventCalendarProps<E>,
  ref: React.ForwardedRef<HTMLDivElement>,
) {
  const labels = {
    ...defaultLabels,
    ...Object.fromEntries(Object.entries(customLabels ?? {}).filter(([, label]) => label != null)),
  } as Required<EventCalendarLabels>;
  const today = day(new Date());
  const [visibleMonth, setVisibleMonth] = React.useState(() => monthStart(defaultMonth ?? today));
  const [localView, setLocalView] = React.useState(defaultView);
  const month = controlledMonth ? monthStart(controlledMonth) : visibleMonth;
  const view = controlledView ?? localView;
  const visibleRows = Number.isNaN(maxEventsPerDay) ? 3 : Math.max(1, Math.trunc(maxEventsPerDay));
  const [focusedDay, setFocusedDay] = React.useState(today);
  const activeDay = +monthStart(focusedDay) === +month ? focusedDay
    : +monthStart(today) === +month ? today : month;
  const grid = React.useRef<HTMLTableElement>(null);
  const focusAfterChange = React.useRef(false);
  const titleId = React.useId();
  const gridLabelledBy = labelledBy ?? (ariaLabel ? undefined : titleId);
  const spans = React.useMemo(() => eventSpans(events), [events]);
  const gridStart = day(month, -((month.getDay() - weekStartsOn + 7) % 7));

  const monthFormat = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" });
  const fullDate = new Intl.DateTimeFormat(locale, { dateStyle: "full" });
  const fullDateTime = new Intl.DateTimeFormat(locale, { dateStyle: "full", timeStyle: "short" });
  const time = new Intl.DateTimeFormat(locale, { timeStyle: "short" });
  const hour = new Intl.DateTimeFormat(locale, { hour: "numeric" });
  const dayNumber = new Intl.DateTimeFormat(locale, { day: "numeric" });
  const shortWeekday = new Intl.DateTimeFormat(locale, { weekday: "short" });
  const longWeekday = new Intl.DateTimeFormat(locale, { weekday: "long" });

  function showMonth(target: Date) {
    const next = monthStart(target);
    if (+next === +month) return;
    if (controlledMonth === undefined) setVisibleMonth(next);
    onMonthChange?.(next);
  }

  React.useLayoutEffect(() => {
    // A controlled month may update later, or not at all. Until it does, leave focus where it is.
    if (!focusAfterChange.current || +monthStart(focusedDay) !== +month) return;
    focusAfterChange.current = false;
    if (!grid.current?.contains(document.activeElement)) return;
    grid.current.querySelector<HTMLButtonElement>('[data-calendar-day][tabindex="0"]')?.focus();
  }, [focusedDay, +month]);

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
    focusAfterChange.current = true;
    setFocusedDay(next);
    showMonth(next);
  }

  function onDayClick(event: React.MouseEvent<HTMLElement>, date: Date) {
    const target = event.target as Element;
    // React also bubbles clicks from popovers portaled out of this cell.
    if (!event.currentTarget.contains(target) || target.closest("[data-calendar-item]")) return;
    setFocusedDay(date);
    onDateClick?.(date);
  }

  function showView(next: EventCalendarView) {
    if (next === view) return;
    if (controlledView === undefined) setLocalView(next);
    onViewChange?.(next);
  }

  function eventName({ event, first, last, end }: EventSpan<E>) {
    const when = event.allDay ? fullDate.formatRange(first, last)
      : end ? fullDateTime.formatRange(event.start, end)
      : fullDateTime.format(event.start);
    return `${event.title}, ${when}`;
  }

  // "9 AM" leaves more room for titles in narrow cells. A bare hour is unclear on a 24-hour clock.
  function compactTime(date: Date) {
    return hour.resolvedOptions().hour12 && date.getMinutes() === 0 ? hour.format(date) : time.format(date);
  }

  function renderSegment({ item, columns, row, continuesBefore, continuesAfter }: WeekSegment<E>) {
    const { event, first, last } = item;
    const tone = event.tone ?? "neutral";
    const isBar = event.allDay || +first !== +last;
    const startInset = continuesBefore ? 0 : 0.25;
    const endInset = continuesAfter ? 0 : 0.25;
    return (
      <CalendarItem key={item.key} name={eventName(item)}
        onClick={onEventClick && (() => onEventClick(event))}
        className={cn(
          "absolute z-10 overflow-hidden bg-sato-base text-xs text-sato-ink",
          !continuesBefore && "rounded-s-sato-sm",
          !continuesAfter && "rounded-e-sato-sm",
        )}
        style={{
          top: `${dateHeight + row * rowHeight}rem`,
          height: `${rowHeight - 0.125}rem`,
          insetInlineStart: `${startInset}rem`,
          width: `calc(${columns * 100}% - ${startInset + endInset}rem)`,
        }}>
        <span className={cn("flex size-full min-w-0 items-center gap-1 px-1.5", isBar ? cn("font-medium", barTones[tone]) : onEventClick && "hover:bg-sato-tint")}>
          {renderEvent ? renderEvent(event, { view }) : <>
            {!isBar && <span className={cn("size-1.5 shrink-0 rounded-full", dotTones[tone])} />}
            {!isBar && <span dir="auto" className="shrink-0 tabular-nums text-sato-ink-subtle">{compactTime(event.start)}</span>}
            <span dir="auto" className="truncate">{event.title}</span>
          </>}
        </span>
      </CalendarItem>
    );
  }

  /** The part of the event's time that falls on this day, or undefined when it fills the day. */
  function timeOnDay({ event, first, last, end }: EventSpan<E>, date: Date) {
    if (event.allDay || (+first < +date && +date < +last)) return undefined;
    if (end && +first === +last) {
      // formatRange adds both dates when the end is midnight, on the next calendar day.
      return sameDay(end, first) ? time.formatRange(event.start, end) : `${time.format(event.start)} – ${time.format(end)}`;
    }
    return end && +date === +last ? `– ${time.format(end)}` : time.format(event.start);
  }

  function eventsByDay(date: Date) {
    const items = spansOnDay(spans, date).map((item) => ({ item, when: timeOnDay(item, date) }));
    const begins = ({ event }: EventSpan<E>) => Math.max(+event.start, +date);
    return [
      ...items.filter(({ when }) => when == null),
      ...items.filter(({ when }) => when != null).sort((a, b) => begins(a.item) - begins(b.item)),
    ];
  }

  function renderRow(event: E, when = labels.allDay) {
    return renderEvent ? renderEvent(event, { view }) : <>
      <span className={cn("me-2 size-1.5 shrink-0 rounded-full", dotTones[event.tone ?? "neutral"])} />
      <span dir="auto" className="me-2 shrink-0 tabular-nums text-sato-ink-subtle">{when}</span>
      <span dir="auto" className="truncate">{event.title}</span>
    </>;
  }

  function renderMore(date: Date, count: number) {
    const title = fullDate.format(date);
    const more = labels.more(count);
    const rowClassName = "block w-full rounded-sato-sm px-2 py-1.5";
    return (
      <Popover title={title} className="w-72" trigger={
        <button type="button" data-calendar-item="" aria-label={`${more}, ${title}`}
          className={cn(itemClassName, "absolute inset-x-1 truncate rounded-sato-sm px-1.5 text-xs text-sato-ink-subtle hover:bg-sato-tint")}
          style={{ top: `${dateHeight + visibleRows * rowHeight}rem`, height: `${rowHeight - 0.125}rem` }}>{more}</button>
      }>
        <ul className="-mx-2 mt-2 max-h-64 overflow-y-auto">
          {eventsByDay(date).map(({ item, when }) => {
            const content = <ItemContent name={eventName(item)}>
              {renderRow(item.event, when)}
            </ItemContent>;
            return <li key={item.key}>
              {onEventClick
                ? <PopoverClose className={cn(itemClassName, rowClassName, "hover:bg-sato-tint")} onClick={() => onEventClick(item.event)}>{content}</PopoverClose>
                : <div className={cn("relative", rowClassName)}>{content}</div>}
            </li>;
          })}
        </ul>
      </Popover>
    );
  }

  function renderDay(date: Date, column: number, segments: WeekSegment<E>[]) {
    const hidden = segments.filter((segment) => segment.row >= visibleRows
      && segment.column <= column && column < segment.column + segment.columns).length;
    const rows = Math.min(visibleRows + 1, Math.max(4, ...segments.map(({ row }) => row + 1)));
    const isToday = +date === +today;
    const dayProps = {
      "aria-current": isToday ? "date" as const : undefined,
      className: cn(
        "inline-flex h-6 min-w-6 items-center justify-center rounded-sato-control px-1 text-xs tabular-nums",
        date.getMonth() !== month.getMonth() && "text-sato-ink-subtle",
        isToday && "bg-sato-accent font-medium text-sato-accent-ink",
      ),
      children: dayNumber.format(date),
    };
    return (
      <td key={column} role="gridcell"
        onClick={onDateClick && ((event) => onDayClick(event, date))}
        className={cn("relative border-t border-sato-hairline p-0 align-top not-first:border-s", onDateClick && "cursor-pointer")}
        style={{ height: `${dateHeight + rows * rowHeight}rem` }}>
        <div className="flex justify-end p-1">
          {onDateClick ? (
            <button type="button" data-calendar-day="" {...dayProps} aria-label={fullDate.format(date)} tabIndex={sameDay(activeDay, date) ? 0 : -1}
              onKeyDown={(event) => onDayKey(event, date)}
              className={cn(dayProps.className, "cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-sato-focus", !isToday && "hover:bg-sato-tint")} />
          ) : <span {...dayProps} />}
        </div>
        {segments.map((segment) => segment.column === column && segment.row < visibleRows && renderSegment(segment))}
        {hidden > 0 && renderMore(date, hidden)}
      </td>
    );
  }

  function renderMonth() {
    return (
      <div className="overflow-x-auto">
        <table ref={grid} role="grid" aria-label={ariaLabel} aria-labelledby={gridLabelledBy}
          className="w-full min-w-[40rem] table-fixed border-separate border-spacing-0">
          <thead><tr>
            {weekdays.map((offset) => {
              const date = day(gridStart, offset);
              return <th key={offset} scope="col" abbr={longWeekday.format(date)}
                className="border-t border-sato-hairline px-2 py-1.5 text-end text-xs font-normal text-sato-ink-subtle">{shortWeekday.format(date)}</th>;
            })}
          </tr></thead>
          <tbody>
            {Array.from({ length: weeksShown }, (_, week) => {
              const weekStart = day(gridStart, week * 7);
              const segments = layoutWeek(spans, weekStart);
              return <tr key={week}>{weekdays.map((column) => renderDay(day(weekStart, column), column, segments))}</tr>;
            })}
          </tbody>
        </table>
      </div>
    );
  }

  function renderList() {
    const dayCount = day(changeMonth(month, 1), -1).getDate();
    const days = Array.from({ length: dayCount }, (_, index) => day(month, index))
      .map((date) => ({ date, items: eventsByDay(date) }))
      .filter(({ items }) => items.length > 0);
    return (
      <div role="group" aria-label={ariaLabel} aria-labelledby={gridLabelledBy} className="border-t border-sato-hairline">
        {days.length === 0 && <div className="p-3"><Empty heading={labels.empty} /></div>}
        {days.map(({ date, items }) => {
          const headingId = `${titleId}-${date.getDate()}`;
          return (
            <section key={+date} aria-labelledby={headingId} className="not-first:border-t not-first:border-sato-hairline">
              <h3 id={headingId} aria-current={+date === +today ? "date" : undefined}
                className="bg-sato-recessed px-3 py-1.5 text-xs font-medium text-sato-ink-subtle aria-[current=date]:text-sato-ink-strong">{fullDate.format(date)}</h3>
              <ul className="p-1">
                {items.map(({ item, when }) => (
                  <li key={item.key}>
                    <CalendarItem name={eventName(item)} onClick={onEventClick && (() => onEventClick(item.event))}
                      className={cn("block w-full rounded-sato-sm px-2 py-1.5", onEventClick && "hover:bg-sato-tint")}>
                      {renderRow(item.event, when)}
                    </CalendarItem>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    );
  }

  return (
    <div ref={ref} className={cn("isolate min-w-0 overflow-hidden rounded-sato-card border border-sato-line bg-sato-base text-sm text-sato-ink", className)} {...props}>
      <div className="flex flex-wrap items-center gap-2 p-3">
        <Button variant="secondary" size="sm" onClick={() => showMonth(today)}>{labels.today}</Button>
        <div className="flex items-center">
          <Button variant="ghost" size="icon" className="size-7" aria-label={labels.previousMonth} onClick={() => showMonth(changeMonth(month, -1))}>
            <RiArrowLeftSLine aria-hidden="true" className="rtl:-scale-x-100" />
          </Button>
          <Button variant="ghost" size="icon" className="size-7" aria-label={labels.nextMonth} onClick={() => showMonth(changeMonth(month, 1))}>
            <RiArrowRightSLine aria-hidden="true" className="rtl:-scale-x-100" />
          </Button>
        </div>
        <h2 id={titleId} aria-live="polite" className="font-semibold text-sato-ink-strong">{monthFormat.format(month)}</h2>
        <div className="ms-auto flex flex-wrap items-center gap-2">
          {actions}
          <ButtonGroup aria-label={labels.view}>
            {(["month", "list"] as const).map((option) => (
              <Button key={option} variant="secondary" size="sm" aria-pressed={view === option}
                className="aria-pressed:bg-sato-tint aria-pressed:text-sato-ink-strong not-aria-pressed:text-sato-ink-subtle"
                onClick={() => showView(option)}>{labels[option]}</Button>
            ))}
          </ButtonGroup>
        </div>
      </div>
      {view === "list" ? renderList() : renderMonth()}
    </div>
  );
}

export const EventCalendar = React.forwardRef(EventCalendarRoot) as <E extends CalendarEvent = CalendarEvent>(
  props: EventCalendarProps<E> & React.RefAttributes<HTMLDivElement>,
) => React.ReactElement | null;
