import { describe, expect, it } from 'vitest'
import { completionRate, dateKey, defaults, fromKg, reminderState, toKg } from './data'

describe('data helpers', () => {
  it('uses local calendar dates', () => expect(dateKey(new Date(2026, 0, 9))).toBe('2026-01-09'))
  it('converts weight units round trip', () => expect(fromKg(toKg(180, 'lb'), 'lb')).toBeCloseTo(180))
  it('calculates reminder state', () => expect(reminderState('09:00', new Date(2026,0,1,10,0))).toBe('due'))
  it('calculates completion over seven days', () => {
    const now = new Date(2026, 0, 7, 12)
    const data = structuredClone(defaults); data.habits = data.habits.slice(0, 2)
    data.days[dateKey(now)] = {date:dateKey(now),completed:['plan','protein'],intention:'',obstacle:'',note:''}
    expect(completionRate(data, 7, now)).toBe(14)
  })
})
