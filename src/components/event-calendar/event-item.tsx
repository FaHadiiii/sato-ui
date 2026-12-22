import * as React from "react";
import { cn } from "../../lib/cn";
import { sameDay } from "../../lib/date";
import { Popover, PopoverClose } from "../popover";
import { spansOnDay, type CalendarEvent, type CalendarEventTone, type EventSpan, type WeekSegment } from "./layout";
import type { EventCalendarLabels, EventCalendarView } from "./event-calendar";

export function calendarFormats(locale?: string) {
  const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, options);
  return {
    month: format({ month: "long", year: "numeric" }),
    shortMonth: format({ month: "short" }),
    mediumDate: format({ dateStyle: "medium" }),
    longDate: format({ dateStyle: "long" }),
    fullDate: format({ dateStyle: "full" }),
    fullDateTime: format({ dateStyle: "full", timeStyle: "short" }),
    rangeDate: format({ weekday: "short", month: "short", day: "numeric", year: "numeric" }),
    rangeDateTime: format({ weekday: "short", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "numeric" }),
    time: format({ timeStyle: "short" }),
    hour: format({ hour: "numeric" }),
    day: format({ day: "numeric" }),
    shortWeekday: format({ weekday: "short" }),
    longWeekday: format({ weekday: "long" }),
  };
}

export type CalendarFormats = ReturnType<typeof calendarFormats>;

/** What every view needs from the calendar around it. */
export interface CalendarContext<E extends CalendarEvent> {
  spans: readonly EventSpan<E>[];
  /** The selected day. */
  date: Date;
  now: Date;
  today: Date;
  /** Whether the calendar itself, not the window, is short on width. */
  narrow: boolean;
  /** False until the calendar first has a size, such as in a hidden tab. */
  shown: boolean;
  view: EventCalendarView;
  views: readonly EventCalendarView[];
  labels: Required<EventCalendarLabels>;
  formats: CalendarFormats;
  weekStartsOn: number;
  visibleRows: number;
  labelledBy?: string;
  ariaLabel?: string;
  selectDate: (date: Date) => void;
  showView: (view: EventCalendarView) => void;
  /** Set when events can be activated. Receives the activated element. */
  openEvent?: (event: E, trigger: HTMLElement) => void;
  /** Set when days and times can be activated. */
  openDate?: (date: Date, context: { allDay: boolean }, trigger: HTMLElement) => void;
  renderEvent?: (event: E, context: { view: EventCalendarView }) => React.ReactNode;
}

export const chipTones: Record<CalendarEventTone, string> = {
  neutral: "border-sato-line bg-sato-tint text-sato-ink",
  info: "border-current/20 bg-sato-info-tint text-sato-info",
  success: "border-current/20 bg-sato-success-tint text-sato-success",
  warning: "border-current/20 bg-sato-warning-tint text-sato-warning",
  danger: "border-current/20 bg-sato-danger-tint text-sato-danger",
  teal: "border-current/20 bg-sato-badge-teal-tint text-sato-badge-teal",
  purple: "border-current/20 bg-sato-badge-purple-tint text-sato-badge-purple",
};

export const dotTones: Record<CalendarEventTone, string> = {
  neutral: "bg-sato-ink-subtle",
  info: "bg-sato-info",
  success: "bg-sato-success",
  warning: "bg-sato-warning",
  danger: "bg-sato-danger",
  teal: "bg-sato-badge-teal",
  purple: "bg-sato-badge-purple",
};

// Fixed rem heights line up event rows without measuring the DOM.
export const rowHeight = 1.5;

export function remInPixels() {
  return parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
}

export function eventName<E extends CalendarEvent>({ event, first, last, end }: EventSpan<E>, { fullDate, fullDateTime }: CalendarFormats) {
  const when = event.allDay ? fullDate.formatRange(first, last)
    : end ? fullDateTime.formatRange(event.start, end)
    : fullDateTime.format(event.start);
  return `${event.title}, ${when}`;
}

/** "9 AM" leaves more room for titles in narrow cells. A bare hour is unclear on a 24-hour clock. */
export function compactTime(date: Date, { hour, time }: CalendarFormats) {
  return hour.resolvedOptions().hour12 && date.getMinutes() === 0 ? hour.format(date) : time.format(date);
}

/** The part of the event's time that falls on this day, or undefined when it fills the day. */
function timeOnDay<E extends CalendarEvent>({ event, first, last, end }: EventSpan<E>, date: Date, { time }: CalendarFormats) {
  if (event.allDay || (+first < +date && +date < +last)) return undefined;
  if (end && +first === +last) {
    // formatRange adds both dates when the end is midnight, on the next calendar day.
    return sameDay(end, first) ? time.formatRange(event.start, end) : `${time.format(event.start)} – ${time.format(end)}`;
  }
  return end && +date === +last ? `– ${time.format(end)}` : time.format(event.start);
}

export function eventsByDay<E extends CalendarEvent>(spans: readonly EventSpan<E>[], date: Date, formats: CalendarFormats) {
  const items = spansOnDay(spans, date).map((item) => ({ item, when: timeOnDay(item, date, formats) }));
  const begins = ({ event }: EventSpan<E>) => Math.max(+event.start, +date);
  return [
    ...items.filter(({ when }) => when == null),
    ...items.filter(({ when }) => when != null).sort((a, b) => begins(a.item) - begins(b.item)),
  ];
}

interface CalendarItemProps {
  name: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

function ItemContent({ name, children }: Pick<CalendarItemProps, "name" | "children">) {
  return <>
    <span className="sr-only">{name}</span>
    <span aria-hidden="true" className="flex size-full min-w-0 items-center rounded-[inherit]">{children}</span>
  </>;
}

// Draw the focus ring above the content, which would otherwise paint over an inset ring.
const itemClassName = "relative cursor-pointer text-start outline-none focus-visible:after:absolute focus-visible:after:inset-0 focus-visible:after:rounded-[inherit] focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-sato-focus";

export function CalendarItem({ name, onClick, className, style, children }: CalendarItemProps) {
  const content = <ItemContent name={name}>{children}</ItemContent>;
  return onClick ? (
    <button type="button" data-calendar-item="" style={style} onClick={onClick}
      className={cn(itemClassName, className)}>
      {content}
    </button>
  ) : <div data-calendar-item="" style={style} className={cn("relative", className)}>{content}</div>;
}

interface EventChipProps<E extends CalendarEvent> {
  context: CalendarContext<E>;
  segment: WeekSegment<E>;
  /** Height above the first row of chips, in rem. */
  offset?: number;
  className?: string;
}

/** An event over one or more days, placed in the cell of its first visible day. */
export function EventChip<E extends CalendarEvent>({ context, segment, offset = 0, className }: EventChipProps<E>) {
  const { item, columns, row, continuesBefore, continuesAfter } = segment;
  const { formats, openEvent, renderEvent, view } = context;
  const { event, first, last } = item;
  const spansDays = event.allDay || +first !== +last;
  const startInset = continuesBefore ? 0 : 0.25;
  const endInset = continuesAfter ? 0 : 0.25;
  return (
    <CalendarItem name={eventName(item, formats)} onClick={openEvent && ((click) => openEvent(event, click.currentTarget))}
      className={cn(
        // Some tints are translucent, so keep the grid lines from showing through.
        "absolute z-10 overflow-hidden bg-sato-layer-panel text-xs",
        !continuesBefore && "rounded-s-sato-sm",
        !continuesAfter && "rounded-e-sato-sm",
        className,
      )}
      style={{
        top: `${offset + row * rowHeight}rem`,
        height: `${rowHeight - 0.125}rem`,
        insetInlineStart: `${startInset}rem`,
        width: `calc(${columns * 100}% - ${startInset + endInset}rem)`,
      }}>
      <span className={cn(
        "flex size-full min-w-0 items-center gap-1 rounded-[inherit] border px-1.5",
        chipTones[event.tone ?? "neutral"],
        continuesBefore && "border-s-0",
        continuesAfter && "border-e-0",
        openEvent && "hover:border-current/50",
      )}>
        {renderEvent ? renderEvent(event, { view }) : <>
          <span dir="auto" className="truncate font-medium">{event.title}</span>
          {!spansDays && <span dir="auto" className="ms-auto shrink-0 tabular-nums">{compactTime(event.start, formats)}</span>}
        </>}
      </span>
    </CalendarItem>
  );
}

interface EventRowProps<E extends CalendarEvent> {
  context: CalendarContext<E>;
  event: E;
  when?: string;
}

function EventRow<E extends CalendarEvent>({ context, event, when = context.labels.allDay }: EventRowProps<E>) {
  return context.renderEvent ? context.renderEvent(event, { view: context.view }) : <>
    <span className={cn("me-2 size-1.5 shrink-0 rounded-full", dotTones[event.tone ?? "neutral"])} />
    <span dir="auto" className="me-2 shrink-0 tabular-nums text-sato-ink-subtle">{when}</span>
    <span dir="auto" className="truncate">{event.title}</span>
  </>;
}

const rowClassName = "block w-full rounded-sato-sm px-2 py-1.5";

interface DayEventsProps<E extends CalendarEvent> {
  context: CalendarContext<E>;
  date: Date;
  items?: ReturnType<typeof eventsByDay<E>>;
}

export function DayEvents<E extends CalendarEvent>({ context, date, items = eventsByDay(context.spans, date, context.formats) }: DayEventsProps<E>) {
  const { formats, openEvent } = context;
  return (
    <ul className="p-1">
      {items.map(({ item, when }) => (
        <li key={item.key}>
          <CalendarItem name={eventName(item, formats)} onClick={openEvent && ((click) => openEvent(item.event, click.currentTarget))}
            className={cn(rowClassName, openEvent && "hover:bg-sato-tint")}>
            <EventRow context={context} event={item.event} when={when} />
          </CalendarItem>
        </li>
      ))}
    </ul>
  );
}

interface MoreEventsProps<E extends CalendarEvent> {
  context: CalendarContext<E>;
  date: Date;
  count: number;
  /** Events listed in the popover. Defaults to all of the day's events. */
  spans?: readonly EventSpan<E>[];
  offset?: number;
}

export function MoreEvents<E extends CalendarEvent>({ context, date, count, spans = context.spans, offset = 0 }: MoreEventsProps<E>) {
  const { formats, labels, openEvent, visibleRows } = context;
  const button = React.useRef<HTMLButtonElement>(null);
  const title = formats.fullDate.format(date);
  const more = labels.more(count);
  return (
    <Popover title={title} className="w-72" trigger={
      <button ref={button} type="button" data-calendar-item="" aria-label={`${more}, ${title}`}
        className={cn(itemClassName, "absolute inset-x-1 truncate rounded-sato-sm px-1.5 text-xs text-sato-ink-subtle hover:bg-sato-tint")}
        style={{ top: `${offset + visibleRows * rowHeight}rem`, height: `${rowHeight - 0.125}rem` }}>{more}</button>
    }>
      <ul className="-mx-2 mt-2 max-h-64 overflow-y-auto">
        {eventsByDay(spans, date, formats).map(({ item, when }) => {
          const content = <ItemContent name={eventName(item, formats)}>
            <EventRow context={context} event={item.event} when={when} />
          </ItemContent>;
          return <li key={item.key}>
            {openEvent
              ? <PopoverClose className={cn(itemClassName, rowClassName, "hover:bg-sato-tint")} onClick={() => openEvent(item.event, button.current!)}>{content}</PopoverClose>
              : <div className={cn("relative", rowClassName)}>{content}</div>}
          </li>;
        })}
      </ul>
    </Popover>
  );
}

/** Focuses an element once the date it shows has been rendered. A controlled date may update later, or not at all. */
export function useFocusAfterChange(container: React.RefObject<HTMLElement | null>, selector: string, shown: number) {
  const pending = React.useRef<number>(undefined);
  React.useLayoutEffect(() => {
    if (pending.current !== shown) return;
    pending.current = undefined;
    // Focus falls back to the body when the focused element is removed.
    const active = document.activeElement;
    if (active !== document.body && !container.current?.contains(active)) return;
    container.current?.querySelector<HTMLElement>(selector)?.focus();
  });
  return (target: number) => { pending.current = target; };
}
