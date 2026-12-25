import { describe, expect, test } from 'bun:test'
import { authorInitials, formatPostDate } from '../lib/format'

describe('formatPostDate', () => {
  test('formats English dates like the Figma journal chrome', () => {
    expect(formatPostDate('2020-06-18', 'en')).toBe('Jun 18, 2020')
    expect(formatPostDate('2020-05-28')).toBe('May 28, 2020')
  })

  test('formats French dates in French locale order', () => {
    expect(formatPostDate('2020-06-18', 'fr')).toBe('18 juin 2020')
  })

  test('returns an empty string for missing or invalid dates', () => {
    expect(formatPostDate(undefined, 'en')).toBe('')
    expect(formatPostDate('not-a-date', 'fr')).toBe('')
  })
})

describe('authorInitials', () => {
  test('uses first and last name initials', () => {
    expect(authorInitials('Carlo Moleka Sambea')).toBe('CS')
    expect(authorInitials('Amina Diallo')).toBe('AD')
    expect(authorInitials('  ')).toBe('')
  })
})
