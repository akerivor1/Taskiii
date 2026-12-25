import type { Task } from './tasks'

const MINUTES = 60

const pad = (n: number) => String(n).padStart(2, '0')

/** Start and end in calendar notation, without a time zone: the calendar uses the device's. */
function span(scheduled: string): [string, string] {
  const format = (d: Date) =>
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`
  const start = new Date(scheduled)
  return [format(start), format(new Date(start.getTime() + MINUTES * 60_000))]
}

export function googleCalendarUrl(task: Task): string {
  const params = new URLSearchParams({ action: 'TEMPLATE', text: task.title, dates: span(task.scheduled).join('/') })
  return `https://calendar.google.com/calendar/render?${params}`
}

/** An .ics event, which Apple Calendar and Outlook open. */
export function icsEvent(task: Task, now = new Date()): string {
  const [start, end] = span(task.scheduled)
  const text = task.title.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n')
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Taskiii//EN',
    'BEGIN:VEVENT',
    `UID:${task.id}@taskiii`,
    `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${text}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}
