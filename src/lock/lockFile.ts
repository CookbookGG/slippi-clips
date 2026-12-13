import { readFileSync, rmSync } from 'node:fs'
import { readFile, rm, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { isAlive } from '../utils/process/isAlive.js'

export type LockHolder = { pid: number; startedAt: string; command: string }

export type LockState = { kind: 'free' } | { kind: 'held'; holder: LockHolder } | { kind: 'stale'; holder: LockHolder } | { kind: 'unreadable'; ageMs: number }

const LOCK_FILE = 'render.lock'

const UNREADABLE_GRACE_MS = 5000

export const lockPathIn = (cacheDir: string): string => join(cacheDir, LOCK_FILE)

const parseHolder = (text: string): LockHolder | null => {
  try {
    const data = JSON.parse(text)
    return typeof data?.pid === 'number' ? { pid: data.pid, startedAt: String(data.startedAt ?? ''), command: String(data.command ?? '') } : null
  } catch {
    return null
  }
}

export const readLockState = async (cacheDir: string): Promise<LockState> => {
  const path = lockPathIn(cacheDir)
  const text = await readFile(path, 'utf8').catch(() => null)
  if (text === null) return { kind: 'free' }
  const holder = parseHolder(text)
  if (holder !== null) return isAlive(holder.pid) ? { kind: 'held', holder } : { kind: 'stale', holder }
  const stats = await stat(path).catch(() => null)
  return stats === null ? { kind: 'free' } : { kind: 'unreadable', ageMs: Date.now() - stats.mtimeMs }
}

export const tryCreateLock = async (cacheDir: string): Promise<boolean> => {
  const holder: LockHolder = { pid: process.pid, startedAt: new Date().toISOString(), command: process.argv.slice(1).join(' ') }
  return writeFile(lockPathIn(cacheDir), JSON.stringify(holder), { flag: 'wx' }).then(
    () => true,
    (error: NodeJS.ErrnoException) => {
      if (error.code === 'EEXIST') return false
      throw error
    },
  )
}

export const clearStaleLock = async (cacheDir: string, state: LockState): Promise<void> => {
  const current = await readLockState(cacheDir)
  const unchanged =
    (state.kind === 'stale' && current.kind === 'stale' && current.holder.pid === state.holder.pid) ||
    (state.kind === 'unreadable' && current.kind === 'unreadable' && current.ageMs >= UNREADABLE_GRACE_MS)
  if (unchanged) await rm(lockPathIn(cacheDir), { force: true })
}

export const isClearable = (state: LockState): boolean => state.kind === 'stale' || (state.kind === 'unreadable' && state.ageMs >= UNREADABLE_GRACE_MS)

const readTextSync = (path: string): string => {
  try {
    return readFileSync(path, 'utf8')
  } catch {
    return ''
  }
}

export const removeOwnLock = (cacheDir: string): void => {
  if (parseHolder(readTextSync(lockPathIn(cacheDir)))?.pid === process.pid) rmSync(lockPathIn(cacheDir), { force: true })
}
