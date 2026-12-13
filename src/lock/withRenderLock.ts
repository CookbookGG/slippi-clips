import { acquireLock, type WaitOptions } from './acquireLock.js'
import { removeOwnLock } from './lockFile.js'

const DEFAULT_TIMEOUT_SECONDS = 1800

const SIGNALS = ['SIGINT', 'SIGTERM'] as const

type Held = { count: number; ready: Promise<() => void> }

const held = new Map<string, Held>()

const waitOptions = (): WaitOptions => ({
  timeoutMs: Number(process.env.SLCLIP_LOCK_TIMEOUT_SECONDS ?? DEFAULT_TIMEOUT_SECONDS) * 1000,
  pollMs: 500,
  report: (message) => console.error(message),
})

const releaseOnSignal = (cacheDir: string): (() => void) => {
  const handler = (): void => {
    removeOwnLock(cacheDir)
    setImmediate(() => process.exit(130))
  }
  SIGNALS.forEach((signal) => process.once(signal, handler))
  return () => SIGNALS.forEach((signal) => process.off(signal, handler))
}

const acquireAndWatch = async (cacheDir: string): Promise<() => void> => {
  await acquireLock(cacheDir, waitOptions())
  return releaseOnSignal(cacheDir)
}

const enter = (cacheDir: string): Promise<unknown> => {
  const current = held.get(cacheDir)
  const ready = current?.ready ?? acquireAndWatch(cacheDir)
  held.set(cacheDir, { count: (current?.count ?? 0) + 1, ready })
  return ready.catch((error) => {
    held.delete(cacheDir)
    throw error
  })
}

const leave = async (cacheDir: string): Promise<void> => {
  const current = held.get(cacheDir)!
  if (current.count > 1) return void held.set(cacheDir, { ...current, count: current.count - 1 })
  held.delete(cacheDir)
  const unregister = await current.ready
  unregister()
  removeOwnLock(cacheDir)
}

export const withRenderLock = async <T>(cacheDir: string, work: () => Promise<T>): Promise<T> => {
  await enter(cacheDir)
  try {
    return await work()
  } finally {
    await leave(cacheDir)
  }
}
