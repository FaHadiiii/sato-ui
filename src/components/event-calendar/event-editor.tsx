import * as React from "react";
import { RiCloseLine } from "@remixicon/react";
import { cn } from "../../lib/cn";
import { layerPanelClassName } from "../../lib/layer";
import { Button } from "../button";
import { Dialog } from "../dialog";
import { Popover, PopoverClose } from "../popover";
import { createToastManager, Toast } from "../toast";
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
  duplicateFailed?: (title: string) => string;
  deleteFailed?: (title: string) => string;
  restoreFailed?: (title: string) => string;
  /** The title of a duplicated event. */
  copy?: (title: string) => string;
  added?: string;
  saved?: string;
  duplicated?: string;
  deleted?: (title: string) => string;
  restored?: string;
  undo?: string;
  retry?: string;
  dismiss?: string;
  notifications?: string;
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
  duplicateFailed: (title) => `Couldn't duplicate “${title}”`,
  deleteFailed: (title) => `Couldn't delete “${title}”`,
  restoreFailed: (title) => `Couldn't restore “${title}”`,
  copy: (title) => `${title} (copy)`,
  added: "Event added",
  saved: "Event saved",
  duplicated: "Event duplicated",
  deleted: (title) => `“${title}” deleted`,
  restored: "Event restored",
  undo: "Undo",
  retry: "Try again",
  dismiss: "Dismiss notification",
  notifications: "Notifications",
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
  toastManager: EventCalendarProps<E>["toastManager"];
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
  context, labels, locale, events, open, setOpen, rangeKey, root, onEventSave, onEventDelete, toastManager,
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
    if (open?.kind === "details" && !open.pending && !open.error && (!found || open.rangeKey !== rangeKey)) replace(undefined);
    else if (open?.ref && found && found !== open.ref.event) replace({ ...open, ref: eventRef(events, found) });
  });

  // A save that finishes at the same time may already have closed it.
  const replace = (next: OpenEditor<E> | undefined) => setOpen((latest) => (latest === open ? next : latest));

  const openedAt = React.useRef(0);
  React.useLayoutEffect(() => { openedAt.current = Date.now(); }, [open?.kind]);

  React.useLayoutEffect(() => {
    // The pressed button was disabled while the app worked, which drops focus.
    if (open?.error && !open.pending) actedFrom.current?.focus();
  }, [open?.error, open?.pending]);

  const [ownToasts] = React.useState(createToastManager);
  const toasts = toastManager ?? ownToasts;
  const mounted = React.useRef(false);
  React.useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  // A toast can outlive the render that created it.
  const latestSave = React.useRef(onEventSave);
  React.useEffect(() => { latestSave.current = onEventSave; });

  /** Runs an app callback, then closes the editor, or shows the error in it. */
  async function run(action: () => void | Promise<unknown>, failed: string, succeeded: () => void) {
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
      succeeded();
    } catch {
      if (!mounted.current) toasts.add({ title: failed, type: "error" });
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

  React.useEffect(() => {
    // Someone who presses elsewhere has moved on.
    const forget = () => { returnedTo.current = null; };
    window.addEventListener("pointerdown", forget, true);
    return () => window.removeEventListener("pointerdown", forget, true);
  }, []);

  React.useLayoutEffect(() => {
    // An app may remove the event after focus has returned to it.
    if (!returnedTo.current || returnedTo.current.isConnected) return;
    returnedTo.current = null;
    if (document.activeElement === document.body) focusTarget()?.focus({ preventScroll: true });
  });

  // Another event may have been opened by the press that closes this one.
  const close = (reason?: string) => {
    // The second press of a double click lands on the backdrop of the dialog the first one opened.
    if (reason === "outside-press" && Date.now() - openedAt.current < 500) return;
    setOpen((latest) => (latest === open && !latest?.pending ? undefined : latest));
  };
  const event = details && ((open?.kind === "details" && found) || details.ref.event);

  function submit(draft: EventDraft) {
    if (!onEventSave || !form) return;
    if (!form.ref) return void run(() => onEventSave(createEvent(draft, form.id), { action: "add" }), labels.saveFailed, () => confirm(labels.added));
    const previous = found ?? form.ref.event;
    void run(() => onEventSave(applyDraft(previous, form.initial, draft), { action: "edit", previous }), labels.saveFailed, () => confirm(labels.saved));
  }

  const confirm = (title: string) => toasts.add({ title, type: "success" });

  function duplicate(previous: E) {
    if (!onEventSave) return;
    const copy = { ...previous, id: newEventId(), title: labels.copy(previous.title) };
    void run(() => onEventSave(copy, { action: "duplicate", previous }), labels.duplicateFailed(previous.title), () => confirm(labels.duplicated));
  }

  function remove(removed: E) {
    if (!onEventDelete) return;
    void run(() => onEventDelete(removed), labels.deleteFailed(removed.title), () => {
      const title = labels.deleted(removed.title);
      if (onEventSave) offerRestore(removed, { title, timeout: 10_000 }, labels.undo);
      else toasts.add({ title });
    });
  }

  function offerRestore(removed: E, toast: { title: string; timeout: number; type?: string }, action: string) {
    let used = false;
    const id = toasts.add({
      ...toast,
      actionProps: {
        children: action,
        onClick: () => {
          if (used) return;
          used = true;
          // The button that holds focus is about to go away.
          if (mounted.current) focusTarget()?.focus({ preventScroll: true });
          toasts.close(id);
          void restore(removed);
        },
      },
    });
  }

  async function restore(removed: E) {
    try {
      await latestSave.current?.(removed, { action: "restore" });
      confirm(labels.restored);
    } catch {
      // Stays until dismissed, because it holds the only copy of the event.
      offerRestore(removed, { title: labels.restoreFailed(removed.title), type: "error", timeout: 0 }, labels.retry);
    }
  }

  const card = details && event && (
    <EventDetails event={event} formats={context.formats} allDay={context.labels.allDay} locale={locale} labels={labels}
      pending={!!details.pending} error={details.error}
      onEdit={onEventSave && (() => setOpen({ kind: "form", id: newEventId(), ref: details.ref, initial: draftOf(event), trigger: details.trigger }))}
      onDuplicate={onEventSave && (() => duplicate(event))} onDelete={onEventDelete && (() => remove(event))} />
  );
  const cardProps = {
    open: open?.kind === "details",
    onOpenChange: (next: boolean, { reason }: { reason: string }) => { if (!next) close(context.narrow ? reason : undefined); },
    finalFocus,
  };

  return <>
    {(onEventSave || onEventDelete) && !toastManager && <Toast toastManager={ownToasts} closeLabel={labels.dismiss} viewportLabel={labels.notifications} />}
    {event && (context.narrow ? (
      <Dialog title={<EventTitle event={event} />} closeLabel={labels.close} size="sm" {...cardProps}>
        <div data-calendar-details="dialog">{card}</div>
      </Dialog>
    ) : (
      <Popover title={<span className="block py-2 ps-3 pe-11"><EventTitle event={event} /></span>} className="w-88 max-w-[calc(100vw-2rem)] p-0.5" anchor={anchor} {...cardProps}>
        <PopoverClose render={<Button variant="ghost" size="icon" />} className="absolute end-1.5 top-1.5 size-7" aria-label={labels.close}>
          <RiCloseLine aria-hidden="true" />
        </PopoverClose>
        <div className={cn(layerPanelClassName, "p-3")}>{card}</div>
      </Popover>
    ))}
    {form && (
      <EventForm key={form.id} title={form.ref ? labels.editTitle : labels.add} labels={labels} allDay={context.labels.allDay} initial={form.initial}
        open={open?.kind === "form"} pending={form.pending} error={form.error} onSubmit={submit} onClose={close} finalFocus={finalFocus} />
    )}
  </>;
}
