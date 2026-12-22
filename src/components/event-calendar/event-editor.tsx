import * as React from "react";
import { RiCloseLine } from "@remixicon/react";
import { Button } from "../button";
import { Dialog } from "../dialog";
import { Popover, PopoverClose } from "../popover";
import { eventRef, findEvent, type EventRef } from "./editing";
import { EventDetails, EventTitle } from "./event-details";
import type { CalendarContext } from "./event-item";
import type { CalendarEvent } from "./layout";

export interface EventCalendarEditingLabels {
  close?: string;
  edit?: string;
  duplicate?: string;
  delete?: string;
}

export const defaultEditingLabels: Required<EventCalendarEditingLabels> = {
  close: "Close",
  edit: "Edit",
  duplicate: "Duplicate",
  delete: "Delete",
};

export interface OpenEditor<E extends CalendarEvent> {
  kind: "details";
  ref: EventRef<E>;
  /** The element that opened it. */
  trigger: HTMLElement;
  /** The dates shown when it opened. */
  rangeKey: string;
}

interface EventEditorProps<E extends CalendarEvent> {
  context: CalendarContext<E>;
  labels: Required<EventCalendarEditingLabels>;
  locale?: string;
  events: readonly E[];
  open: OpenEditor<E> | undefined;
  setOpen: React.Dispatch<React.SetStateAction<OpenEditor<E> | undefined>>;
  rangeKey: string;
  root: React.RefObject<HTMLElement | null>;
  canSave: boolean;
  onEventDelete?: (event: E) => void | Promise<unknown>;
}

/** Keeps a position after the element is removed, so an open card does not jump. */
function anchorTo(element: HTMLElement) {
  let rect = element.getBoundingClientRect();
  return {
    contextElement: element,
    getBoundingClientRect() {
      if (element.isConnected) rect = element.getBoundingClientRect();
      return rect;
    },
  };
}

export function EventEditor<E extends CalendarEvent>({
  context, labels, locale, events, open, setOpen, rangeKey, root, canSave, onEventDelete,
}: EventEditorProps<E>) {
  // Closing animates, so keep what was open until it is gone.
  const last = React.useRef(open);
  if (open) last.current = open;
  const shown = open ?? last.current;
  const found = open && findEvent(events, open.ref);
  const returnedTo = React.useRef<HTMLElement | null>(null);
  const trigger = shown?.trigger;
  const anchor = React.useMemo(() => trigger && anchorTo(trigger), [trigger]);

  React.useLayoutEffect(() => {
    if (!open) return;
    if (!found || open.rangeKey !== rangeKey) setOpen(undefined);
    else if (found !== open.ref.event) setOpen({ ...open, ref: eventRef(events, found) });
  });

  function focusTarget() {
    // Only one day or time can be tabbed to, and it may no longer be the one that was pressed.
    if (trigger?.isConnected && trigger.tabIndex !== -1) return trigger;
    return root.current?.querySelector<HTMLElement>(':is([data-calendar-day],[data-calendar-slot])[tabindex="0"]')
      ?? root.current?.querySelector<HTMLElement>("[data-calendar-scroll], button") ?? null;
  }

  function finalFocus() {
    returnedTo.current = focusTarget();
    return returnedTo.current;
  }

  React.useLayoutEffect(() => {
    // An app may remove the event after focus has returned to it.
    if (!returnedTo.current || returnedTo.current.isConnected) return;
    returnedTo.current = null;
    if (document.activeElement === document.body) focusTarget()?.focus();
  });

  if (!shown) return null;

  const event = found ?? shown.ref.event;
  // Another event may have been opened by the press that closes this one.
  const close = () => setOpen((current) => (current === open ? undefined : current));
  const onOpenChange = (next: boolean) => { if (!next) close(); };
  const details = <EventDetails event={event} formats={context.formats} allDay={context.labels.allDay} locale={locale} labels={labels} pending={false}
    onEdit={canSave ? () => {} : undefined} onDuplicate={canSave ? () => {} : undefined} onDelete={onEventDelete ? () => {} : undefined} />;

  return context.narrow ? (
    <Dialog title={<EventTitle event={event} />} closeLabel={labels.close} size="sm" open={!!open} onOpenChange={onOpenChange} finalFocus={finalFocus}>
      <div data-calendar-details="dialog">{details}</div>
    </Dialog>
  ) : (
    <Popover title={<span className="block pe-8"><EventTitle event={event} /></span>} className="w-80" anchor={anchor}
      open={!!open} onOpenChange={onOpenChange} finalFocus={finalFocus}>
      <PopoverClose render={<Button variant="ghost" size="icon" />} className="absolute end-2 top-2 size-7" aria-label={labels.close}>
        <RiCloseLine aria-hidden="true" />
      </PopoverClose>
      <div className="mt-1 ps-5">{details}</div>
    </Popover>
  );
}
