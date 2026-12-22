import * as React from "react";
import { RiAddLine, RiCalendarCheckLine, RiCalendarLine, RiListUnordered } from "@remixicon/react";
import { cn } from "../../lib/cn";
import { CommandPalette, type CommandPaletteItem } from "../command-palette";
import { dotTones, type CalendarContext } from "./event-item";
import type { CalendarEvent, EventSpan } from "./layout";

export interface EventCalendarCommandLabels {
  /** Names the menu, its button, and its search field. */
  title?: string;
  placeholder?: string;
  empty?: string;
  close?: string;
  actions?: string;
  events?: string;
}

export const defaultCommandLabels: Required<EventCalendarCommandLabels> = {
  title: "Search calendar",
  placeholder: "Search events and commands…",
  empty: "Nothing found.",
  close: "Close search",
  actions: "Actions",
  events: "Events",
};

export const viewKeys = { month: "M", week: "W", day: "D", list: "L" } as const;

interface CommandMenuProps<E extends CalendarEvent> {
  context: CalendarContext<E>;
  labels: Required<EventCalendarCommandLabels>;
  addLabel: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Where focus was when the menu opened. */
  openedFrom: React.RefObject<HTMLElement | null>;
  root: React.RefObject<HTMLElement | null>;
  onAdd?: () => void;
  /** Returns whether it opened something that takes focus. */
  onEvent: (item: EventSpan<E>) => boolean;
}

export function CommandMenu<E extends CalendarEvent>({
  context, labels, addLabel, open, onOpenChange, openedFrom, root, onAdd, onEvent,
}: CommandMenuProps<E>) {
  const { spans, today, narrow, views, formats, labels: calendarLabels, selectDate, showView } = context;
  const movesFocus = React.useRef(false);
  React.useLayoutEffect(() => { if (open) movesFocus.current = false; }, [open]);

  const found = React.useMemo(() => {
    const upcoming = spans.filter(({ last }) => last >= today).sort((a, b) => +a.event.start - +b.event.start);
    const past = spans.filter(({ last }) => last < today).sort((a, b) => +b.event.start - +a.event.start);
    return [...upcoming, ...past].map((item) => ({
      item, label: `${item.event.title} · ${formats.rangeDate.formatRange(item.first, item.last)}`,
    }));
  }, [spans, +today, formats]);

  const items: CommandPaletteItem[] = [
    ...(onAdd ? [{
      id: "add", group: labels.actions, label: addLabel, icon: <RiAddLine />,
      onSelect: () => { movesFocus.current = true; onAdd(); },
    }] : []),
    { id: "today", group: labels.actions, label: calendarLabels.today, icon: <RiCalendarCheckLine />, onSelect: () => selectDate(today) },
    ...(views.length > 1 ? views.map((view) => ({
      id: view, group: calendarLabels.view, label: calendarLabels[view], shortcut: narrow ? undefined : viewKeys[view],
      icon: view === "list" ? <RiListUnordered /> : <RiCalendarLine />, onSelect: () => showView(view),
    })) : []),
    ...found.map(({ item, label }) => ({
      id: `event-${item.key}`, group: labels.events, label,
      icon: <span className="flex size-4 items-center justify-center"><span className={cn("size-2 rounded-full", dotTones[item.event.tone ?? "neutral"])} /></span>,
      onSelect: () => { movesFocus.current = onEvent(item); },
    })),
  ];

  return (
    <CommandPalette open={open} onOpenChange={onOpenChange} items={items} limit={50}
      title={labels.title} searchLabel={labels.title} placeholder={labels.placeholder} emptyMessage={labels.empty} closeLabel={labels.close}
      finalFocus={() => {
        if (movesFocus.current) return false;
        return openedFrom.current?.isConnected ? openedFrom.current : root.current;
      }} />
  );
}
