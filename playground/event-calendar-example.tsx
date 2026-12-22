import { useState } from "react";
import { Button, EventCalendar, type CalendarEvent } from "sato-ui";

const now = new Date();
const today = now.getDate();
const at = (date: number, hour = 0, minute = 0) => new Date(now.getFullYear(), now.getMonth(), date, hour, minute);

const events: CalendarEvent[] = [
  { id: "planning", title: "Sprint planning", start: at(3, 10), end: at(3, 11), tone: "info" },
  { id: "offsite", title: "Team offsite", start: at(5), end: at(10), allDay: true, tone: "purple" },
  { id: "standup", title: "Standup", start: at(15, 9), end: at(15, 9, 30), tone: "info" },
  { id: "design", title: "Design review", start: at(15, 11), end: at(15, 12), tone: "teal" },
  { id: "interview", title: "Interview", start: at(15, 13), end: at(15, 14), tone: "neutral" },
  { id: "release", title: "Release", start: at(15, 15), tone: "success" },
  { id: "retro", title: "Retro", start: at(15, 16), end: at(15, 17), tone: "warning" },
  { id: "roadmap", title: "Roadmap", start: at(today, 9), end: at(today, 11), tone: "purple" },
  { id: "support", title: "Support", start: at(today, 10), end: at(today, 12), tone: "warning" },
  { id: "deadline", title: "Report due", start: at(22), allDay: true, tone: "danger" },
];

export function EventCalendarExample() {
  const [selected, setSelected] = useState<CalendarEvent>();
  const [status, setStatus] = useState("Select an event, a day, or a time.");

  return (
    <div className="grid w-full min-w-0 gap-3">
      <EventCalendar events={events}
        actions={<Button size="sm" onClick={() => setStatus("Open your event form here.")}>Add event</Button>}
        daySidebar={selected
          ? <><p className="font-medium text-sato-ink-strong">{selected.title}</p><p className="text-xs text-sato-ink-subtle">{selected.start.toLocaleString()}</p></>
          : <p className="text-xs text-sato-ink-subtle">Select an event to see its details.</p>}
        onEventClick={(event) => { setSelected(event); setStatus(`Event: ${event.title}`); }}
        onDateClick={(date, { allDay }) => setStatus(allDay ? `Day: ${date.toLocaleDateString()}` : `Time: ${date.toLocaleString()}`)} />
      <p role="status" className="text-sm text-sato-ink-subtle">{status}</p>
    </div>
  );
}
