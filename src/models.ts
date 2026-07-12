export type Tab = 'today' | 'progress' | 'history' | 'settings'
export type Unit = 'lb' | 'kg'
export interface Habit { id: string; name: string; emoji: string; reminder?: string; enabled: boolean }
export interface DailyEntry { date: string; completed: string[]; intention: string; obstacle: string; note: string }
export interface WeightEntry { date: string; kg: number }
export interface AppData {
  version: 1
  onboarded: boolean
  name: string
  unit: Unit
  weightEnabled: boolean
  habits: Habit[]
  days: Record<string, DailyEntry>
  weights: WeightEntry[]
}
