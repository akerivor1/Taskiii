import { describe, expect, it } from 'vitest'
import { parseDump } from './parseDump'

// Friday
const today = new Date(2030, 0, 4)
const parse = (text: string, categories: string[] = []) => parseDump(text, categories, today)

describe('parseDump', () => {
  it('splits on lines, commas, sentence ends and "וגם"', () => {
    expect(parse('- לקנות חלב, לשטוף כלים. להתקשר לבנק וגם לשלם ארנונה\n2. לקרוא').map((d) => d.title)).toEqual([
      'לקנות חלב',
      'לשטוף כלים',
      'להתקשר לבנק',
      'לשלם ארנונה',
      'לקרוא',
    ])
  })

  it('turns date words into deadlines and removes them from the title', () => {
    expect(parse('להגיש תרגיל עד מחר')).toEqual([{ title: 'להגיש תרגיל', due: '2030-01-05', category: '' }])
    expect(parse('מחרתיים לקנות מתנה')[0]).toMatchObject({ title: 'לקנות מתנה', due: '2030-01-06' })
    expect(parse('פגישה ביום שלישי')[0]).toMatchObject({ title: 'פגישה', due: '2030-01-08' })
    expect(parse('call mom on Monday')[0]).toMatchObject({ title: 'call mom', due: '2030-01-07' })
    expect(parse('לשלם עד 12.1')[0]).toMatchObject({ title: 'לשלם', due: '2030-01-12' })
    expect(parse('דוח 2/1')[0]).toMatchObject({ title: 'דוח', due: '2031-01-02' })
  })

  it('leaves look-alikes and impossible dates as text', () => {
    for (const text of ['לקנות 2.5 ליטר חלב', 'ארוחת שבת', 'דוח 31/2', 'מחר']) {
      expect(parse(text)).toEqual([{ title: text, due: '', category: '' }])
    }
  })

  it('picks up an existing category named in the text', () => {
    expect(parse('תרגיל בסטטיסטיקה', ['סטטיסטיקה'])[0].category).toBe('סטטיסטיקה')
  })
})
