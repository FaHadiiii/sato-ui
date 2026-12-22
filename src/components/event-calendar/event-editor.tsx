import * as React from "react";
import { RiCloseLine } from "@remixicon/react";
import { Button } from "../button";
import { Dialog } from "../dialog";
import { Popover, PopoverClose } from "../popover";
import { applyDraft, createEvent, draftOf, eventRef, findEvent, newEventId, type DraftError, type EventDraft, type EventRef } from "./editing";
import type { EventCalendarProps } from "./event-calendar";
import { EventDetails, EventTitle } from "./event-details";
import { EventForm } from "./event-form";
import type { CalendarContext } from "./event-item";
import type { CalendarEvent, CalendarEventTone } from "./layout";

export interface EventCalendarEditingLabels extends Partial<Record<CalendarEventTone | DraftError, string>> {
  add?: string;
  editTitle?: string;
  title?: string;
  starts?: string;
  startTime?: string;
  ends?: string;
  endTime?: string;
  color?: string;
  cancel?: string;
  save?: string;
  saveFailed?: string;
  close?: string;
  edit?: string;
  duplicate?: string;
  delete?: string;
}

export const defaultEditingLabels: Required<EventCalendarEditingLabels> = {
  add: "Add event",
  editTitle: "Edit event",
  title: "Title",
  starts: "Starts",
  startTime: "Start time",
  ends: "Ends",
  endTime: "End time",
  color: "Color",
  cancel: "Cancel",
  save: "Save",
  saveFailed: "Couldn't save. Try again.",
  titleRequired: "Enter a title",
  invalidDate: "Enter a valid start",
  endIncomplete: "Enter both an end date and time, or leave both empty",
  endBeforeStart: "End must be after the start",
  neutral: "Gray",
  info: "Blue",
  success: "Green",
  warning: "Yellow",
  danger: "Red",
  teal: "Teal",
  purple: "Purple",
  close: "Close",
  edit: "Edit",
  duplicate: "Duplicate",
  delete: "Delete",
};

interface OpenBase {
  /** The element that opened it. */
  trigger: HTMLElement;
  /** Set while the app saves or deletes. Nothing may close or replace the editor meanwhile. */
  pending?: boolean;
  error?: string;
}

export interface OpenDetails<E extends CalendarEvent> extends OpenBase {
  kind: "details";
  ref: EventRef<E>;
  /** The dates shown when it opened. */
  rangeKey: string;
}

export interface OpenForm<E extends CalendarEvent> extends OpenBase {
  kind: "form";
  /** Names one opening of the form, and becomes the id of an added event. */
  id: string;
  /** Unset when adding. */
  ref?: EventRef<E>;
  initial: EventDraft;
}

export type OpenEditor<E extends CalendarEvent> = OpenDetails<E> | OpenForm<E>;

interface EventEditorProps<E extends CalendarEvent> {
  context: CalendarContext<E>;
  labels: Required<EventCalendarEditingLabels>;
  locale?: string;
  events: readonly E[];
  open: OpenEditor<E> | undefined;
  setOpen: React.Dispatch<React.SetStateAction<OpenEditor<E> | undefined>>;
  rangeKey: string;
  root: React.RefObject<HTMLElement | null>;
  onEventSave: EventCalendarProps<E>["onEventSave"];
  onEventDelete: EventCalendarProps<E>["onEventDelete"];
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
  context, labels, locale, events, open, setOpen, rangeKey, root, onEventSave, onEventDelete,
}: EventEditorProps<E>) {
  // Closing animates, so keep what was open until it is gone.
  const lastDetails = React.useRef<OpenDetails<E>>(undefined);
  const lastForm = React.useRef<OpenForm<E>>(undefined);
  if (open?.kind === "details") lastDetails.current = open;
  if (open?.kind === "form") lastForm.current = open;
  const details = lastDetails.current;
  const form = lastForm.current;
  const found = open?.ref && findEvent(events, open.ref);
  const current = React.useRef(open);
  const busy = React.useRef(false);
  const finished = React.useRef<OpenEditor<E>>(undefined);
  const returnedTo = React.useRef<HTMLElement | null>(null);
  const actedFrom = React.useRef<HTMLElement | null>(null);
  const lastTrigger = React.useRef(open?.trigger);
  const anchor = React.useMemo(() => details && anchorTo(details.trigger), [details?.trigger]);

  React.useLayoutEffect(() => {
    current.current = open;
    if (open) lastTrigger.current = open.trigger;
    if (open?.kind === "details" && !open.pending && !open.error && (!found || open.rangeKey !== rangeKey)) setOpen(undefined);
    else if (open?.ref && found && found !== open.ref.event) setOpen({ ...open, ref: eventRef(events, found) });
  });

  React.useLayoutEffect(() => {
    // The pressed button was disabled while the app worked, which drops focus.
    if (open?.error && !open.pending) actedFrom.current?.focus();
  }, [open?.error, open?.pending]);

  /** Runs an app callback, then closes the editor, or shows the error in it. */
  async function run(action: () => void | Promise<unknown>, failed: string) {
    if (!open || busy.current || finished.current === open) return;
    busy.current = true;
    actedFrom.current = document.activeElement as HTMLElement | null;
    try {
      const result = action();
      if (result) {
        setOpen({ ...open, pending: true, error: undefined });
        await result;
      }
      finished.current = open;
      setOpen(undefined);
    } catch {
      setOpen((latest) => latest && { ...latest, pending: false, error: failed });
    } finally {
      busy.current = false;
    }
  }

  function focusTarget() {
    const trigger = lastTrigger.current;
    // Only one day or time can be tabbed to, and it may no longer be the one that was pressed.
    if (trigger?.isConnected && trigger.tabIndex !== -1) return trigger;
    return root.current?.querySelector<HTMLElement>(':is([data-calendar-day],[data-calendar-slot])[tabindex="0"]')
      ?? root.current?.querySelector<HTMLElement>("[data-calendar-scroll], button") ?? null;
  }

  function finalFocus() {
    // Edit replaces the card with the form, which takes focus itself.
    if (current.current) return false;
    returnedTo.current = focusTarget();
    return returnedTo.current;
  }

  React.useLayoutEffect(() => {
    // An app may remove the event after focus has returned to it.
    if (!returnedTo.current || returnedTo.current.isConnected) return;
    returnedTo.current = null;
    if (document.activeElement === document.body) focusTarget()?.focus();
  });

  // Another event may have been opened by the press that closes this one.
  const close = () => setOpen((latest) => (latest === open && !latest?.pending ? undefined : latest));
  const event = details && ((open?.kind === "details" && found) || details.ref.event);

  function submit(draft: EventDraft) {
    if (!onEventSave || !form) return;
    if (!form.ref) return void run(() => onEventSave(createEvent(draft, form.id), { action: "add" }), labels.saveFailed);
    const previous = found ?? form.ref.event;
    void run(() => onEventSave(applyDraft(previous, form.initial, draft), { action: "edit", previous }), labels.saveFailed);
  }

  const card = details && event && (
    <EventDetails event={event} formats={context.formats} allDay={context.labels.allDay} locale={locale} labels={labels}
      pending={!!details.pending} error={details.error}
      onEdit={onEventSave && (() => setOpen({ kind: "form", id: newEventId(), ref: details.ref, initial: draftOf(event), trigger: details.trigger }))}
      onDuplicate={onEventSave && (() => {})} onDelete={onEventDelete && (() => {})} />
  );
  const cardProps = {
    open: open?.kind === "details",
    onOpenChange: (next: boolean) => { if (!next) close(); },
    finalFocus,
  };

  return <>
    {event && (context.narrow ? (
      <Dialog title={<EventTitle event={event} />} closeLabel={labels.close} size="sm" {...cardProps}>
        <div data-calendar-details="dialog">{card}</div>
      </Dialog>
    ) : (
      <Popover title={<span className="block pe-8"><EventTitle event={event} /></span>} className="w-80" anchor={anchor} {...cardProps}>
        <PopoverClose render={<Button variant="ghost" size="icon" />} className="absolute end-2 top-2 size-7" aria-label={labels.close}>
          <RiCloseLine aria-hidden="true" />
        </PopoverClose>
        <div className="mt-1 ps-5">{card}</div>
      </Popover>
    ))}
    {form && (
      <EventForm key={form.id} title={form.ref ? labels.editTitle : labels.add} labels={labels} allDay={context.labels.allDay} initial={form.initial}
        open={open?.kind === "form"} pending={form.pending} error={form.error} onSubmit={submit} onClose={close} finalFocus={finalFocus} />
    )}
  </>;
}
