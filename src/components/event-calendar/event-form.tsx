import * as React from "react";
import { cn } from "../../lib/cn";
import { Button } from "../button";
import { Dialog, DialogClose, type DialogProps } from "../dialog";
import { Field } from "../field";
import { Input } from "../input";
import { Select } from "../select";
import { Switch } from "../switch";
import { draftErrors, moveStart, setAllDay, type DraftErrors, type EventDraft } from "./editing";
import type { EventCalendarEditingLabels } from "./event-editor";
import { dotTones } from "./event-item";
import type { CalendarEventTone } from "./layout";

interface EventFormProps {
  title: string;
  labels: Required<EventCalendarEditingLabels>;
  allDay: string;
  initial: EventDraft;
  open: boolean;
  pending?: boolean;
  error?: string;
  onSubmit: (draft: EventDraft) => void;
  onClose: (reason: string) => void;
  finalFocus: DialogProps["finalFocus"];
}

const tones = Object.keys(dotTones) as CalendarEventTone[];

export function EventForm({ title, labels, allDay, initial, open, pending = false, error, onSubmit, onClose, finalFocus }: EventFormProps) {
  const [draft, setDraft] = React.useState(initial);
  const [errors, setErrors] = React.useState<DraftErrors>({});
  // Date inputs are empty while someone types. The end follows the last complete start.
  const lastStart = React.useRef({ startDate: initial.startDate, startTime: initial.startTime });
  const form = React.useRef<HTMLFormElement>(null);
  const titleInput = React.useRef<HTMLInputElement>(null);
  const timeId = React.useId();
  const touched = (Object.keys(initial) as (keyof EventDraft)[]).some((key) => draft[key] !== initial[key]);

  React.useEffect(() => {
    form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [errors]);

  function change(next: EventDraft) {
    if (!draftErrors(next).start) lastStart.current = { startDate: next.startDate, startTime: next.startTime };
    setDraft(next);
    setErrors({});
  }

  function changeStart(values: Partial<Pick<EventDraft, "startDate" | "startTime">>) {
    const { startDate, startTime } = draft;
    change(moveStart({ ...draft, ...lastStart.current }, { startDate, startTime, ...values }));
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // React events also reach a form around the calendar.
    event.stopPropagation();
    if (!open || pending) return;
    const next = draftErrors(draft, initial);
    // A half-typed end reads as empty, which would otherwise mean no end.
    const halfTyped = [...event.currentTarget.querySelectorAll<HTMLInputElement>("[data-calendar-end]")].some((input) => input.validity.badInput);
    if (halfTyped) next.end ??= "endIncomplete";
    if (Object.keys(next).length > 0) setErrors(next);
    else onSubmit(draft);
  }

  const time = (key: "startTime" | "endTime", label: string) => !draft.allDay && (
    <Input type="time" id={`${timeId}-${key}`} aria-label={label} className="w-32 shrink-0" value={draft[key]} disabled={pending}
      data-calendar-end={key === "endTime" ? "" : undefined}
      onChange={({ target }) => (key === "startTime" ? changeStart({ startTime: target.value }) : change({ ...draft, endTime: target.value }))} />
  );

  return (
    <Dialog title={title} closeLabel={labels.close} size="sm" initialFocus={titleInput} finalFocus={finalFocus} open={open}
      onOpenChange={(next, { reason }) => {
        if (!next && !pending && !(touched && reason === "outside-press")) onClose(reason);
      }}>
      <form ref={form} noValidate className="flex flex-col gap-4" onSubmit={submit}>
        <Field label={labels.title} error={errors.title && labels[errors.title]}>
          <Input ref={titleInput} dir="auto" autoComplete="off" required value={draft.title} disabled={pending}
            onChange={({ target }) => change({ ...draft, title: target.value })} />
        </Field>
        <Field label={allDay} className="flex-row items-center justify-between">
          <Switch checked={draft.allDay} disabled={pending} onCheckedChange={(checked) => change(setAllDay(draft, checked))} />
        </Field>
        <Field label={labels.starts} error={errors.start && labels[errors.start]}>
          <div className="flex gap-2">
            <Input type="date" required value={draft.startDate} disabled={pending} onChange={({ target }) => changeStart({ startDate: target.value })} />
            {time("startTime", labels.startTime)}
          </div>
        </Field>
        <Field label={labels.ends} error={errors.end && labels[errors.end]}>
          <div className="flex gap-2">
            <Input type="date" data-calendar-end="" value={draft.endDate} disabled={pending} onChange={({ target }) => change({ ...draft, endDate: target.value })} />
            {time("endTime", labels.endTime)}
          </div>
        </Field>
        <Field label={labels.color}>
          <Select value={draft.tone} disabled={pending} onValueChange={(tone) => { if (tone) change({ ...draft, tone: tone as CalendarEventTone }); }}
            options={tones.map((tone) => ({
              value: tone,
              label: <span className="flex items-center gap-2"><span aria-hidden="true" className={cn("size-2 rounded-full", dotTones[tone])} />{labels[tone]}</span>,
            }))} />
        </Field>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {error && <p role="alert" className="me-auto text-xs text-sato-danger">{error}</p>}
          <DialogClose render={<Button variant="secondary" />} disabled={pending}>{labels.cancel}</DialogClose>
          <Button type="submit" loading={pending}>{labels.save}</Button>
        </div>
      </form>
    </Dialog>
  );
}
