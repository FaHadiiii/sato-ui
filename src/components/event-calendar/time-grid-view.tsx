import * as React from "react";
import { cn } from "../../lib/cn";
import { day } from "../../lib/date";
import { CalendarItem, chipTones, compactTime, EventChip, eventName, MoreEvents, remInPixels, rowHeight, useFocusAfterChange, type CalendarContext } from "./event-item";
import { fillsDays, layoutDays, layoutTimes, type CalendarEvent, type TimedBlock } from "./layout";

const hourHeight = 4;
const minMinutes = 30;
const allDayInset = 0.125;
const gutterWidth = 3.5;
const gutterClassName = "sticky start-0 w-14 shrink-0 bg-sato-layer-panel";
const slots = Array.from({ length: 48 }, (_, index) => index);

const slotTime = (date: Date, slot: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, slot * 30);
const toRem = (minutes: number) => `${(minutes / 60) * hourHeight}rem`;

interface TimeGridViewProps<E extends CalendarEvent> {
  context: CalendarContext<E>;
  start: Date;
  days: 1 | 7;
}

export function TimeGridView<E extends CalendarEvent>({ context, start, days }: TimeGridViewProps<E>) {
  const { spans, date: selected, narrow, shown, now, today, labels, formats, views, visibleRows, selectDate, showView, openEvent, openDate, renderEvent, view } = context;
  const scroller = React.useRef<HTMLDivElement>(null);
  const placedStart = React.useRef<number | undefined>(undefined);
  const openingDay = React.useRef(false);
  const dates = Array.from({ length: days }, (_, index) => day(start, index));
  const allDaySpans = spans.filter(fillsDays);
  const segments = layoutDays(allDaySpans, start, days);
  const allDayRows = Math.min(visibleRows + 1, Math.max(0, ...segments.map(({ row }) => row + 1)));

  const headingHeight = (days > 1 ? 2.125 : 0) + (allDayRows > 0 ? allDayRows * rowHeight + allDayInset * 2 : 0);

  React.useLayoutEffect(() => {
    if (!scroller.current) return;
    const showsToday = dates.some((date) => +date === +today);
    const hour = showsToday ? Math.max(0, now.getHours() + now.getMinutes() / 60 - 1) : 7;
    scroller.current.scrollTop = hour * hourHeight * remInPixels();
    // The heading that opened the day is gone, so keep focus nearby.
    if (openingDay.current && document.activeElement === document.body) scroller.current.focus({ preventScroll: true });
    openingDay.current = false;
    // Moving to another week or day keeps the reader's place.
  }, [days, shown]);

  React.useLayoutEffect(() => {
    const column = scroller.current?.querySelector<HTMLElement>("[data-calendar-column]");
    const moved = placedStart.current !== +start;
    placedStart.current = narrow ? +start : undefined;
    if (!narrow || !scroller.current || !column) return;
    const offset = dates.findIndex((date) => +date === +selected) * column.offsetWidth;
    const middle = offset + column.offsetWidth / 2 - Math.abs(scroller.current.scrollLeft);
    // Selecting a day already in view keeps the reader's place.
    if (!moved && middle >= 0 && middle <= scroller.current.clientWidth - gutterWidth * remInPixels()) return;
    scroller.current.scrollLeft = getComputedStyle(scroller.current).direction === "rtl" ? -offset : offset;
  }, [narrow, days, +start, +selected]);

  // Slots are known by day and index: when clocks change, two of them can share a time.
  const [focus, setFocus] = React.useState({ day: selected, slot: 18, selected: +selected });
  const activeDay = focus.selected === +selected && dates.some((date) => +date === +focus.day) ? focus.day : selected;
  const focusOn = useFocusAfterChange(scroller, '[data-calendar-slot][tabindex="0"]', +activeDay + focus.slot);

  function onSlotKey(event: React.KeyboardEvent, date: Date, slot: number) {
    let next = date;
    let nextSlot = slot;
    switch (event.key) {
      case "ArrowUp": nextSlot = Math.max(0, slot - 1); break;
      case "ArrowDown": nextSlot = Math.min(slots.length - 1, slot + 1); break;
      case "ArrowLeft": next = day(date, -1); break;
      case "ArrowRight": next = day(date, 1); break;
      case "Home": next = dates[0]; break;
      case "End": next = dates[days - 1]; break;
      case "PageUp": next = day(date, -days); break;
      case "PageDown": next = day(date, days); break;
      default: return;
    }
    event.preventDefault();
    const visible = dates.some((shown) => +shown === +next);
    focusOn(+next + nextSlot);
    setFocus({ day: next, slot: nextSlot, selected: visible ? +selected : +next });
    if (!visible) selectDate(next);
  }

  function onSlotClick(date: Date, slot: number, trigger: HTMLElement) {
    setFocus({ day: date, slot, selected: +date });
    selectDate(date);
    openDate?.(slotTime(date, slot), { allDay: false }, trigger);
  }

  function renderHeading(date: Date) {
    const isToday = +date === +today;
    const name = formats.fullDate.format(date);
    const content = <>
      {formats.shortWeekday.format(date)}
      <span className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-sato-sm px-1 font-medium tabular-nums text-sato-ink",
        isToday && "bg-sato-accent text-sato-accent-ink",
      )}>{formats.day.format(date)}</span>
    </>;
    const className = "flex min-w-0 flex-1 items-center justify-center gap-1 border-s border-sato-hairline py-1.5 text-xs text-sato-ink-subtle";
    return views.includes("day") ? (
      <button key={+date} type="button" aria-label={name} aria-current={isToday ? "date" : undefined}
        onClick={() => { openingDay.current = true; selectDate(date); showView("day"); }}
        className={cn(className, "cursor-pointer outline-none hover:bg-sato-tint focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sato-focus")}>{content}</button>
    ) : <div key={+date} aria-current={isToday ? "date" : undefined} aria-label={name} className={className}>{content}</div>;
  }

  function renderBlock({ item, start: from, end: to, column, columns }: TimedBlock<E>, date: Date) {
    const { event } = item;
    const startsToday = +item.first === +date;
    const when = startsToday || !item.end ? compactTime(event.start, formats) : `– ${compactTime(item.end, formats)}`;
    return (
      <CalendarItem key={item.key} name={eventName(item, formats)} onClick={openEvent && ((click) => openEvent(event, click.currentTarget))}
        className="pointer-events-auto absolute rounded-sato-control p-px text-xs"
        style={{
          top: toRem(from),
          height: toRem(to - from),
          insetInlineStart: `${(column / columns) * 100}%`,
          width: `${100 / columns}%`,
        }}>
        <span className="size-full overflow-hidden rounded-[inherit] bg-sato-layer-panel">
          <span className={cn(
            "flex size-full min-w-0 rounded-[inherit] border px-1 py-0.5",
            to - from < 45 ? "items-center gap-1" : "flex-col",
            chipTones[event.tone ?? "neutral"],
            openEvent && "hover:border-current/50",
          )}>
            {renderEvent ? renderEvent(event, { view }) : <>
              <span dir="auto" className="truncate font-medium">{event.title}</span>
              <span dir="auto" className="truncate tabular-nums">{when}</span>
            </>}
          </span>
        </span>
      </CalendarItem>
    );
  }

  return (
    <div ref={scroller} data-calendar-scroll="" role="group" aria-label={context.ariaLabel} aria-labelledby={context.labelledBy}
      tabIndex={openDate || openEvent ? -1 : 0}
      // Keeps focused items clear of the fixed headings.
      style={{ scrollPaddingTop: `${headingHeight}rem`, scrollPaddingInlineStart: `${gutterWidth}rem` }}
      className={cn("relative min-w-0 overflow-auto outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sato-focus", narrow ? "h-[40rem]" : "flex-1")}>
      <div className={cn(narrow && days > 1 && "min-w-[44rem]")}>
        {(days > 1 || allDayRows > 0) && (
          <div className="sticky top-0 z-30 border-b border-sato-line bg-sato-layer-panel">
            {days > 1 && <div className="flex">
              <div className={cn(gutterClassName, "z-20")} />
              {dates.map(renderHeading)}
            </div>}
            {allDayRows > 0 && (
              <div role="group" aria-label={labels.allDay} className={cn("flex", days > 1 && "border-t border-sato-hairline")}>
                <div aria-hidden="true" className={cn(gutterClassName, "z-20 truncate py-1 pe-2 text-end text-[0.625rem]/4 text-sato-ink-subtle")}>{labels.allDay}</div>
                {dates.map((date, column) => {
                  const hidden = segments.filter((segment) => segment.row >= visibleRows
                    && segment.column <= column && column < segment.column + segment.columns).length;
                  return (
                    <div key={+date} className="relative min-w-0 flex-1 border-s border-sato-hairline"
                      style={{ height: `${allDayRows * rowHeight + allDayInset}rem` }}>
                      {segments.map((segment) => segment.column === column && segment.row < visibleRows
                        && <EventChip key={segment.item.key} context={context} segment={segment} offset={allDayInset} />)}
                      {hidden > 0 && <MoreEvents context={context} date={date} count={hidden} spans={allDaySpans} offset={allDayInset} />}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
        <div className="flex">
          <div aria-hidden="true" className={cn(gutterClassName, "z-20")}>
            {slots.filter((slot) => slot % 2 === 0).map((slot) => (
              <div key={slot} className="pe-2 text-end text-[0.625rem]/4 tabular-nums text-sato-ink-subtle" style={{ height: `${hourHeight}rem` }}>
                {slot > 0 && <span dir="auto" className="relative -top-2 inline-block">{compactTime(new Date(2026, 0, 1, slot / 2), formats)}</span>}
              </div>
            ))}
          </div>
          {dates.map((date) => {
            const isToday = +date === +today;
            return (
              <div key={+date} data-calendar-column="" role="group" aria-label={formats.fullDate.format(date)} aria-current={isToday && days === 1 ? "date" : undefined}
                className="relative min-w-0 flex-1 border-s border-sato-hairline">
                {slots.map((slot) => {
                  const slotProps = {
                    style: { height: `${hourHeight / 2}rem` },
                    className: cn("block w-full border-sato-hairline", slot > 0 && "border-t", slot % 2 === 1 && "border-dashed"),
                  };
                  return openDate ? (
                    <button key={slot} {...slotProps} type="button" data-calendar-slot="" aria-label={formats.fullDateTime.format(slotTime(date, slot))}
                      tabIndex={+activeDay === +date && focus.slot === slot ? 0 : -1}
                      onKeyDown={(event) => onSlotKey(event, date, slot)} onClick={(event) => onSlotClick(date, slot, event.currentTarget)}
                      className={cn(slotProps.className, "cursor-pointer outline-none hover:bg-sato-tint focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sato-focus")} />
                  ) : <div key={slot} {...slotProps} />;
                })}
                {/* Leaves a strip beside events where the time below can still be clicked. */}
                <div className="pointer-events-none absolute inset-y-0 start-0 end-2">
                  {layoutTimes(spans, date, minMinutes).map((block) => renderBlock(block, date))}
                </div>
                {isToday && (
                  <div data-calendar-now="" aria-hidden="true" className="pointer-events-none absolute inset-x-0 z-10 h-px bg-sato-danger"
                    style={{ top: toRem(now.getHours() * 60 + now.getMinutes()) }}>
                    <span className="absolute -start-1 -top-1 size-2 rounded-full bg-sato-danger" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
