import { defaults } from './data'
import type { AppData } from './models'

export const STORAGE_KEY = 'kindly-data-v1'
export interface StorageAdapter { load(): AppData; save(data: AppData): void; clear(): void }
export const isAppData = (x: unknown): x is AppData => {
  if (!x || typeof x !== 'object') return false
  const v = x as Partial<AppData>
  return v.version === 1 && typeof v.onboarded === 'boolean' && Array.isArray(v.habits) && !!v.days && Array.isArray(v.weights)
}
export class LocalStorageAdapter implements StorageAdapter {
  load() {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return structuredClone(defaults)
    try { const parsed: unknown = JSON.parse(raw); return isAppData(parsed) ? parsed : structuredClone(defaults) }
    catch { localStorage.setItem(`${STORAGE_KEY}-recovery`, raw); return structuredClone(defaults) }
  }
  save(data: AppData) { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)) }
  clear() { localStorage.removeItem(STORAGE_KEY) }
}
export const exportData = (data: AppData) => JSON.stringify({ exportedAt: new Date().toISOString(), app: 'Kindly', data }, null, 2)
export const importData = (text: string): AppData => {
  const parsed = JSON.parse(text) as { data?: unknown }
  const candidate = parsed.data ?? parsed
  if (!isAppData(candidate)) throw new Error('This does not look like a Kindly backup.')
  return candidate
}
