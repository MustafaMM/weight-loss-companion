import type { AppData, DailyEntry, Unit } from './models'

export const dateKey = (date = new Date()) => {
  const y = date.getFullYear(), m = `${date.getMonth() + 1}`.padStart(2, '0'), d = `${date.getDate()}`.padStart(2, '0')
  return `${y}-${m}-${d}`
}
export const emptyDay = (date: string): DailyEntry => ({ date, completed: [], intention: '', obstacle: '', note: '' })
export const defaults: AppData = {
  version: 1, onboarded: false, name: '', unit: 'lb', weightEnabled: true, days: {}, weights: [],
  habits: [
    { id: 'plan', name: 'Plan my meals', emoji: '✦', reminder: '08:00', enabled: true },
    { id: 'protein', name: 'Include a protein', emoji: '◒', reminder: '12:00', enabled: true },
    { id: 'plants', name: 'Add fruit or vegetables', emoji: '❋', reminder: '17:00', enabled: true },
    { id: 'water', name: 'Drink water regularly', emoji: '◌', reminder: '14:00', enabled: true },
    { id: 'pause', name: 'Pause before an unplanned snack', emoji: '☼', enabled: true },
  ]
}
export const toKg = (value: number, unit: Unit) => unit === 'kg' ? value : value / 2.2046226218
export const fromKg = (kg: number, unit: Unit) => unit === 'kg' ? kg : kg * 2.2046226218
export const completionRate = (data: AppData, days = 7, now = new Date()) => {
  const enabled = data.habits.filter(h => h.enabled).length
  if (!enabled) return 0
  let complete = 0
  for (let i = 0; i < days; i++) { const d = new Date(now); d.setDate(d.getDate() - i); complete += data.days[dateKey(d)]?.completed.length || 0 }
  return Math.round(complete / (enabled * days) * 100)
}
export const reminderState = (time: string | undefined, now = new Date()) => {
  if (!time) return 'none'
  const [h, m] = time.split(':').map(Number)
  return now.getHours() * 60 + now.getMinutes() >= h * 60 + m ? 'due' : 'later'
}
