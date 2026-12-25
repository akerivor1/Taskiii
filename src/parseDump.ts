import { localDate } from './tasks'

export type Draft = { title: string; due: string; category: string }

const HEBREW_DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת']
const ENGLISH_DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']

// \b does not work next to Hebrew letters, so words are delimited by spaces.
const word = (pattern: string) => new RegExp(`(?<=^|\\s)(?:${pattern})(?=$|\\s|!|\\?)`, 'iu')

function inDays(today: Date, days: number): string {
  return localDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() + days))
}

/** The next date falling on that weekday, never today. */
function nextWeekday(today: Date, weekday: number): string {
  return inDays(today, ((weekday - today.getDay() + 6) % 7) + 1)
}

function calendarDate(today: Date, day: number, month: number, year?: number): string {
  const build = (y: number) => new Date(y, month - 1, day)
  let date = build(year === undefined ? today.getFullYear() : year < 100 ? 2000 + year : year)
  if (date.getMonth() !== month - 1 || date.getDate() !== day) return ''
  if (year === undefined && localDate(date) < localDate(today)) date = build(today.getFullYear() + 1)
  return localDate(date)
}

type Rule = [RegExp, (match: RegExpExecArray, today: Date) => string]

const RULES: Rule[] = [
  [word('(?:עד )?מחרתיים'), (_, today) => inDays(today, 2)],
  [word('(?:עד )?מחר|(?:by )?tomorrow'), (_, today) => inDays(today, 1)],
  [word('(?:עד )?היום|(?:by )?today'), (_, today) => inDays(today, 0)],
  [
    word(`(?:עד |ב)?יום (${HEBREW_DAYS.join('|')})|(?:עד |ב)(שבת)`),
    (m, today) => nextWeekday(today, HEBREW_DAYS.indexOf(m[1] ?? m[2])),
  ],
  [
    word(`(?:by |on )?(${ENGLISH_DAYS.join('|')})`),
    (m, today) => nextWeekday(today, ENGLISH_DAYS.indexOf(m[1].toLowerCase())),
  ],
  // 12/1 on its own, or 12.1 only after "עד"/"by", so that "2.5 ליטר" stays text.
  [
    word('(?:(?:עד|by) (?:ה-?)?)?(\\d{1,2})/(\\d{1,2})(?:/(\\d{2}|\\d{4}))?'),
    (m, today) => calendarDate(today, +m[1], +m[2], m[3] ? +m[3] : undefined),
  ],
  [
    word('(?:עד|by) (?:ה-?)?(\\d{1,2})\\.(\\d{1,2})(?:\\.(\\d{2}|\\d{4}))?'),
    (m, today) => calendarDate(today, +m[1], +m[2], m[3] ? +m[3] : undefined),
  ],
]

function toDraft(piece: string, categories: string[], today: Date): Draft {
  let title = piece
  let due = ''
  for (const [pattern, toDate] of RULES) {
    const match = pattern.exec(title)
    if (!match) continue
    const date = toDate(match, today)
    const rest = (title.slice(0, match.index) + title.slice(match.index + match[0].length))
      .replace(/\s+/g, ' ')
      .trim()
    // A piece that is only a date keeps its words as the title.
    if (!date || !rest) continue
    title = rest
    due = date
    break
  }
  const lower = piece.toLowerCase()
  const category = categories.find((c) => lower.includes(c.toLowerCase())) ?? ''
  return { title: title.slice(0, 200), due, category }
}

/** Splits free text into task drafts. It only knows the date words listed above. */
export function parseDump(text: string, categories: string[], today = new Date()): Draft[] {
  // List markers go first, so the dot in "2." is not read as the end of a sentence.
  return text
    .replace(/^[ \t]*(?:[-*•]|\d+[.)](?=\s))[ \t]*/gm, '')
    .split(/[\n,;]+|[.!?](?=\s|$)|(?<=\s)(?:וגם|ואז)(?=\s)/u)
    .map((piece) => piece.trim())
    .filter(Boolean)
    .map((piece) => toDraft(piece, categories, today))
}
