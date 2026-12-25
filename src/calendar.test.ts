import { describe, expect, it } from 'vitest'
import { googleCalendarUrl, icsEvent } from './calendar'
import { parseTasks, type Task } from './tasks'

const task: Task = {
  id: 'x',
  title: 'לקנות; חלב, ולחם',
  done: false,
  createdAt: 0,
  due: '',
  category: '',
  color: '#ffffff',
  scheduled: '2030-12-31T23:30',
  completedAt: 0,
}

describe('calendar export', () => {
  it('makes a one hour event, across midnight too', () => {
    expect(new URL(googleCalendarUrl(task)).searchParams.get('dates')).toBe('20301231T233000/20310101T003000')
    expect(icsEvent(task)).toContain('DTSTART:20301231T233000\r\nDTEND:20310101T003000')
  })

  it('escapes the title', () => {
    expect(icsEvent(task)).toContain('SUMMARY:לקנות\\; חלב\\, ולחם')
  })
})

describe('tasks saved before scheduling existed', () => {
  it('load with an empty schedule', () => {
    const { scheduled: _, ...old } = task
    expect(parseTasks(JSON.stringify([old]))[0].scheduled).toBe('')
  })
})
