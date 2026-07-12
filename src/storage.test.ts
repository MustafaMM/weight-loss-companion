import { beforeEach, describe, expect, it } from 'vitest'
import { defaults } from './data'
import { exportData, importData, LocalStorageAdapter, STORAGE_KEY } from './storage'

describe('local storage', () => {
  beforeEach(() => localStorage.clear())
  it('persists valid data', () => { const s=new LocalStorageAdapter(), d=structuredClone(defaults); d.name='M'; s.save(d); expect(s.load().name).toBe('M') })
  it('preserves malformed data for recovery', () => { localStorage.setItem(STORAGE_KEY,'bad'); expect(new LocalStorageAdapter().load().version).toBe(1); expect(localStorage.getItem(`${STORAGE_KEY}-recovery`)).toBe('bad') })
  it('round-trips a backup', () => { const d=structuredClone(defaults); d.name='Sam'; expect(importData(exportData(d)).name).toBe('Sam') })
  it('rejects unsupported backups', () => expect(()=>importData('{"hello":true}')).toThrow())
})
