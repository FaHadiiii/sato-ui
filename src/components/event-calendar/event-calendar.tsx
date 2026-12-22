import * as React from "react";
import { RiAddLine, RiArrowLeftSLine, RiArrowRightSLine, RiSearchLine } from "@remixicon/react";
import { cn } from "../../lib/cn";
import { layerPanelClassName, layerShellClassName } from "../../lib/layer";
import { changeMonth, day, monthStart } from "../../lib/date";
import { FieldContext } from "../../lib/field-context";
import { Button } from "../button";
import type { DatePickerProps } from "../date-picker";
import { Kbd, KbdGroup } from "../kbd";
import { Select } from "../select";
import { CommandMenu, defaultCommandLabels, viewKeys, type EventCalendarCommandLabels } from "./command-menu";
import { DaySidebar } from "./day-sidebar";
import { eventRef, newDraft, newEventId, proposedStart, type EventDraft } from "./editing";
import { defaultEditingLabels, EventEditor, type EventCalendarEditingLabels, type OpenEditor } from "./event-editor";
import type { createToastManager } from "../toast";
import { calendarFormats, remInPixels, type CalendarContext } from "./event-item";
import { eventSpans, type CalendarEvent, type EventSpan } from "./layout";
import { ListView } from "./list-view";
import { MonthView } from "./month-view";
import { TimeGridView } from "./time-grid-view";

export type EventCalendarView = "month" | "week" | "day" | "list";

export interface EventCalendarRange {
  start: Date;
  /** Exclusive: the day after the last visible one. */
  end: Date;
}

export type EventSaveAction = "add" | "edit" | "duplicate" | "restore";

export interface EventCalendarLabels {
  today?: string;
  previous?: string;
  next?: string;
  view?: string;
  month?: string;
  week?: string;
  day?: string;
  list?: string;
  allDay?: string;
  more?: (count: number) => string;
  empty?: string;
  /** Shown for a day without events when the calendar is narrow. */
  emptyDay?: string;
  /** Which day of a longer event a list row shows. */
  dayOf?: (number: number, total: number) => string;
  /** Labels for the date picker beside the day view. */
  datePicker?: DatePickerProps["labels"];
  /** Text for viewing, adding, editing, and deleting events. */
  editing?: EventCalendarEditingLabels;
  /** Text for the search and command menu. */
  commandMenu?: EventCalendarCommandLabels;
}

export interface EventCalendarProps<E extends CalendarEvent = CalendarEvent>
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  events: readonly E[];
  /** The selected day, which decides the month, week, or day shown. */
  date?: Date;
  defaultDate?: Date;
  onDateChange?: (date: Date) => void;
  view?: EventCalendarView;
  defaultView?: EventCalendarView;
  onViewChange?: (view: EventCalendarView) => void;
  /** Views offered in the dropdown, in order. */
  views?: readonly EventCalendarView[];
  /** Called after mount and whenever the visible dates change. */
  onRangeChange?: (range: EventCalendarRange) => void;
  onEventClick?: (event: E) => void;
  /** Called after a day or time is selected. */
  onDateClick?: (date: Date, context: { allDay: boolean }) => void;
  /** Turns on adding, editing, and duplicating. Apply the change to `events`. A returned promise shows progress, and a rejection keeps the form open. */
  onEventSave?: (event: E | CalendarEvent, context: { action: EventSaveAction; previous?: E }) => void | Promise<unknown>;
  /** Turns on deleting. Remove the event from `events`. */
  onEventDelete?: (event: E) => void | Promise<unknown>;
  /** Shows a card when an event is activated. Defaults to true with `onEventSave` or `onEventDelete`. */
  eventDetails?: boolean;
  /** Sends messages to your own Sato `Toast`. Without it, the calendar shows them itself. */
  toastManager?: ReturnType<typeof createToastManager>;
  /** Replaces an event's visible content. Must not contain interactive elements. */
  renderEvent?: (event: E, context: { view: EventCalendarView }) => React.ReactNode;
  maxEventsPerDay?: number;
  locale?: string;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Turns on single-key shortcuts while focus is in the calendar: M, W, D, and L for views. Also adds a search and command menu, opened with ⌘K or Ctrl K. Defaults to true. */
  shortcuts?: boolean;
  actions?: React.ReactNode;
  /** Shown below the date picker in day view. */
  daySidebar?: React.ReactNode;
  labels?: EventCalendarLabels;
}

const defaultLabels: Required<EventCalendarLabels> = {
  today: "Today",
  previous: "Previous",
  next: "Next",
  view: "Calendar view",
  month: "Month",
  week: "Week",
  day: "Day",
  list: "List",
  allDay: "All day",
  more: (count) => `+${count} more`,
  empty: "No events this month",
  emptyDay: "No events this day",
  dayOf: (number, total) => `Day ${number} of ${total}`,
  datePicker: {},
  editing: {},
  commandMenu: {},
};

/** Fills in labels an app leaves out or passes as undefined. */
function withDefaults<T extends object>(defaults: Required<T>, custom: T | undefined) {
  return { ...defaults, ...Object.fromEntries(Object.entries(custom ?? {}).filter(([, label]) => label != null)) } as Required<T>;
}

const allViews: readonly EventCalendarView[] = ["month", "week", "day", "list"];
// The usual hover tint is too close to the card's shell.
const quietClassName = "bg-transparent shadow-none hover:bg-sato-accent-tint";

function visibleRange(view: EventCalendarView, date: Date, weekStartsOn: number): EventCalendarRange {
  const weekStart = (target: Date) => day(target, -((target.getDay() - weekStartsOn + 7) % 7));
  if (view === "day") return { start: date, end: day(date, 1) };
  if (view === "week") return { start: weekStart(date), end: day(weekStart(date), 7) };
  const start = monthStart(date);
  const end = changeMonth(start, 1);
  return view === "list" ? { start, end } : { start: weekStart(start), end: day(weekStart(day(end, -1)), 7) };
}

/** The server cannot know the platform, so this settles after mounting. */
function useCommandKey() {
  const [key, setKey] = React.useState("Ctrl");
  React.useEffect(() => { if (/Mac|iPhone|iPad/.test(navigator.platform)) setKey("⌘"); }, []);
  return key;
}

function useNow() {
  const [now, setNow] = React.useState(() => new Date());
  React.useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

function useWidth(element: React.RefObject<HTMLElement | null>) {
  const [narrow, setNarrow] = React.useState(false);
  const [shown, setShown] = React.useState(false);
  React.useLayoutEffect(() => {
    const root = element.current;
    if (!root) return;
    const measure = () => {
      // A hidden calendar has no width. Keep its layout until it is shown.
      if (root.clientWidth === 0) return;
      setShown(true);
      // The gap is wider than a scrollbar, whose coming and going would otherwise flip the layout forever.
      setNarrow((current) => root.clientWidth < (current ? 41.5 : 40) * remInPixels());
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, [element]);
  return { narrow, shown };
}

function EventCalendarRoot<E extends CalendarEvent>(
  {
    events, date: controlledDate, defaultDate, onDateChange, view: controlledView, defaultView = "month", onViewChange,
    views, onRangeChange, onEventClick, onDateClick, onEventSave, onEventDelete,
    eventDetails = !!(onEventSave || onEventDelete), toastManager, renderEvent, maxEventsPerDay = 3, locale, weekStartsOn = 0,
    shortcuts = true, actions, daySidebar, labels: customLabels, className, onKeyDown, "aria-label": ariaLabel, "aria-labelledby": labelledBy, ...props
  }: EventCalendarProps<E>,
  ref: React.ForwardedRef<HTMLDivElement>,
) {
  const labels = withDefaults(defaultLabels, customLabels);
  const root = React.useRef<HTMLDivElement>(null);
  React.useImperativeHandle(ref, () => root.current!, []);
  const { narrow, shown } = useWidth(root);
  const now = useNow();
  const today = day(now);
  const [localDate, setLocalDate] = React.useState(() => day(defaultDate ?? today));
  const [localView, setLocalView] = React.useState(defaultView);
  const date = controlledDate ? day(controlledDate) : localDate;
  const offeredViews = views?.length ? views : allViews;
  const view = controlledView ?? (offeredViews.includes(localView) ? localView : offeredViews[0]);
  const range = visibleRange(view, date, weekStartsOn);
  const lastDay = day(range.end, -1);
  const titleId = React.useId();
  const spans = React.useMemo(() => eventSpans(events), [events]);
  const formats = React.useMemo(() => calendarFormats(locale), [locale]);

  const rangeHandler = React.useRef(onRangeChange);
  React.useEffect(() => { rangeHandler.current = onRangeChange; });
  React.useEffect(() => { rangeHandler.current?.(range); }, [+range.start, +range.end]);

  function selectDate(next: Date) {
    if (+next === +date) return;
    if (controlledDate === undefined) setLocalDate(next);
    onDateChange?.(next);
  }

  function showView(next: EventCalendarView) {
    if (next === view) return;
    if (controlledView === undefined) setLocalView(next);
    onViewChange?.(next);
  }

  function move(step: number) {
    selectDate(view === "week" ? day(date, step * 7) : view === "day" ? day(date, step) : changeMonth(date, step));
  }

  const title = view === "day" ? formats.longDate.format(date)
    : view === "week" ? formats.month.formatRange(range.start, lastDay)
    : formats.month.format(date);
  const detail = view === "day" ? formats.longWeekday.format(date)
    : view === "week" ? formats.mediumDate.formatRange(range.start, lastDay)
    : undefined;

  const [open, setOpen] = React.useState<OpenEditor<E>>();
  const keyOf = ({ start, end }: EventCalendarRange) => `${+start}-${+end}`;
  const rangeKey = keyOf(range);

  function openEvent(event: E, trigger: HTMLElement, shownRange = rangeKey) {
    onEventClick?.(event);
    if (eventDetails) show({ kind: "details", ref: eventRef(events, event), trigger, rangeKey: shownRange });
  }

  // A pending save or delete keeps the editor.
  const show = (next: OpenEditor<E>) => setOpen((current) => (current?.pending ? current : next));
  const openForm = (initial: EventDraft, trigger: HTMLElement) => show({ kind: "form", id: newEventId(), initial, trigger });

  // A press that closes the card or a "+N more" list should not also add an event.
  const cardOpen = React.useRef(false);
  const closesCard = React.useRef(false);
  React.useEffect(() => { cardOpen.current = open?.kind === "details"; });
  React.useEffect(() => {
    const onPress = (event: Event) => { closesCard.current = event.type === "pointerdown"
      && (cardOpen.current || !!root.current?.querySelector("[aria-expanded=true]")); };
    window.addEventListener("pointerdown", onPress, true);
    window.addEventListener("keydown", onPress, true);
    return () => {
      window.removeEventListener("pointerdown", onPress, true);
      window.removeEventListener("keydown", onPress, true);
    };
  }, []);

  function openDate(next: Date, clicked: { allDay: boolean }, trigger: HTMLElement) {
    onDateClick?.(next, clicked);
    if (onEventSave && !closesCard.current) openForm(newDraft(next, clicked.allDay), trigger);
  }

  const addButton = React.useRef<HTMLButtonElement>(null);
  const viewSelect = React.useRef<HTMLButtonElement>(null);
  const [shortcutCount, countShortcut] = React.useState(0);

  const commandKey = useCommandKey();
  // Unset until first opened, so a calendar whose menu is never used does not list its events.
  const [menuOpen, setMenuOpen] = React.useState<boolean>();
  const menuButton = React.useRef<HTMLButtonElement>(null);
  const menuOpenedFrom = React.useRef<HTMLElement | null>(null);

  function openMenu() {
    menuOpenedFrom.current = document.activeElement as HTMLElement | null;
    setMenuOpen(true);
  }

  function findFromMenu({ event, first }: EventSpan<E>) {
    selectDate(first);
    if (context.openEvent) openEvent(event, menuButton.current!, keyOf(visibleRange(view, first, weekStartsOn)));
    return eventDetails;
  }

  function onShortcut(event: React.KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    const target = event.target as HTMLElement;
    if (shortcuts && !event.defaultPrevented && (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey
      && event.key.toLowerCase() === "k" && (menuOpen || root.current?.contains(target))) {
      event.preventDefault();
      // The page may have its own menu on the same keys.
      event.stopPropagation();
      if (!menuOpen && !event.repeat) openMenu();
      return;
    }
    if (!shortcuts || event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    // React also reports keys pressed in this calendar's popups, which are elsewhere in the page.
    if (!root.current?.contains(target)) return;
    if (target !== viewSelect.current && target.closest("input, textarea, select, [contenteditable], [role=combobox]")) return;
    const key = event.key.toUpperCase();
    const nextView = offeredViews.find((option) => viewKeys[option] === key);
    if (!nextView) return;
    event.preventDefault();
    showView(nextView);
    countShortcut((count) => count + 1);
  }

  // A shortcut may remove the focused day or event, and the next key needs focus in the calendar.
  React.useEffect(() => {
    if (shortcutCount && document.activeElement === document.body) root.current?.focus({ preventScroll: true });
  }, [shortcutCount]);

  const hint = (key: string) => shortcuts && !narrow && <Kbd aria-hidden="true">{key}</Kbd>;

  const editingLabels = withDefaults(defaultEditingLabels, labels.editing);
  const commandLabels = withDefaults(defaultCommandLabels, labels.commandMenu);

  const context: CalendarContext<E> = {
    spans, date, now, today, narrow, shown, view, views: offeredViews, labels, formats, weekStartsOn,
    visibleRows: Number.isNaN(maxEventsPerDay) ? 3 : Math.max(1, Math.trunc(maxEventsPerDay)),
    labelledBy: labelledBy ?? (ariaLabel ? undefined : titleId), ariaLabel,
    selectDate, showView, renderEvent,
    openEvent: onEventClick || eventDetails ? openEvent : undefined,
    openDate: onDateClick || onEventSave ? openDate : undefined,
  };

  return (
    <div ref={root} tabIndex={-1} onKeyDown={onShortcut}
      className={cn(layerShellClassName, "isolate min-w-0 text-sm text-sato-ink outline-none focus-visible:ring-2 focus-visible:ring-sato-focus", className)} {...props}>
      <div className={cn("flex gap-x-4 gap-y-3 py-2.5 ps-3 pe-2.5", narrow ? "flex-col" : "flex-wrap items-center justify-between")}>
        <div className={cn("flex min-w-0 items-center gap-3", narrow && "justify-between")}>
          <div aria-live="polite" aria-atomic="true" className="min-w-32">
            <h2 id={titleId} className="text-base/6 font-semibold text-sato-ink-strong">{title}</h2>
            {detail && <p className="text-xs text-sato-ink-subtle">{detail}</p>}
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Button variant="ghost" size="icon" className={cn("size-7", quietClassName)} aria-label={labels.previous} onClick={() => move(-1)}>
              <RiArrowLeftSLine aria-hidden="true" className="rtl:-scale-x-100" />
            </Button>
            <Button variant="ghost" size="icon" className={cn("size-7", quietClassName)} aria-label={labels.next} onClick={() => move(1)}>
              <RiArrowRightSLine aria-hidden="true" className="rtl:-scale-x-100" />
            </Button>
            <Button variant="secondary" size="sm" className={cn("ms-1", quietClassName)} onClick={() => selectDate(today)}>{labels.today}</Button>
          </div>
        </div>
        <div className={cn("flex flex-wrap items-center gap-2", narrow && "justify-between")}>
          {actions}
          {shortcuts && (
            <Button ref={menuButton} variant="secondary" size="sm" className={quietClassName} aria-label={commandLabels.title}
              aria-haspopup="dialog" aria-keyshortcuts="Meta+K Control+K" onClick={openMenu}>
              <RiSearchLine aria-hidden="true" />
              {!narrow && <KbdGroup aria-hidden="true"><Kbd>{commandKey}</Kbd><Kbd>K</Kbd></KbdGroup>}
            </Button>
          )}
          {offeredViews.length > 1 && (
            <FieldContext.Provider value={null}>
              {/* The keys belong in the menu, not on its button. */}
              <Select ref={viewSelect} aria-label={labels.view} value={view}
                className={cn("h-7 w-auto text-xs [&_kbd]:hidden [&_span]:w-auto", quietClassName)}
                options={offeredViews.map((option) => ({
                  value: option,
                  label: <span className="flex w-24 items-center justify-between gap-2">{labels[option]}{hint(viewKeys[option])}</span>,
                }))}
                onValueChange={(next) => { if (next) showView(next as EventCalendarView); }} />
            </FieldContext.Provider>
          )}
          {onEventSave && (
            <Button ref={addButton} size="sm"
              onClick={(event) => openForm(newDraft(proposedStart(date, new Date()), false), event.currentTarget)}>
              <RiAddLine aria-hidden="true" />{editingLabels.add}
            </Button>
          )}
        </div>
      </div>
      <div data-calendar-panel="" className={cn(layerPanelClassName, "overflow-hidden")}>
        {view === "month" && <MonthView context={context} start={range.start} end={range.end} />}
        {(view === "week" || view === "day") && (
          <div className={cn("flex", narrow ? "flex-col" : "h-[40rem]")}>
            <TimeGridView context={context} start={range.start} days={view === "week" ? 7 : 1} />
            {view === "day" && <DaySidebar context={context} locale={locale} weekStartsOn={weekStartsOn}>{daySidebar}</DaySidebar>}
          </div>
        )}
        {view === "list" && <ListView context={context} locale={locale} />}
      </div>
      {shortcuts && menuOpen !== undefined && (
        <CommandMenu context={context} labels={commandLabels} addLabel={editingLabels.add} open={menuOpen} onOpenChange={setMenuOpen}
          openedFrom={menuOpenedFrom} root={root} onAdd={onEventSave && (() => addButton.current?.click())} onEvent={findFromMenu} />
      )}
      {(eventDetails || onEventSave || onEventDelete) && (
        <EventEditor context={context} labels={editingLabels} locale={locale} events={events}
          open={open} setOpen={setOpen} rangeKey={rangeKey} root={root} onEventSave={onEventSave} onEventDelete={onEventDelete} toastManager={toastManager} />
      )}
    </div>
  );
}

export const EventCalendar = React.forwardRef(EventCalendarRoot) as <E extends CalendarEvent = CalendarEvent>(
  props: EventCalendarProps<E> & React.RefAttributes<HTMLDivElement>,
) => React.ReactElement | null;
