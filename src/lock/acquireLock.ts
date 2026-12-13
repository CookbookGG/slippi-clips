import { mkdir } from 'node:fs/promises'
import { sleep } from '../utils/async/sleep.js'
import { userError } from '../utils/errors/userError.js'
import { describeHolder } from './describeHolder.js'
import { clearStaleLock, isClearable, lockPathIn, readLockState, tryCreateLock, type LockState } from './lockFile.js'

export type WaitOptions = { timeoutMs: number; pollMs: number; report: (message: string) => void }

const REPORT_EVERY_MS = 30000

const holderLabel = (state: LockState): string => (state.kind === 'held' ? describeHolder(state.holder) : 'an unknown process')

const timeoutError = (cacheDir: string, state: LockState, timeoutMs: number): Error =>
  userError(
    `timed out after ${Math.round(timeoutMs / 1000)}s waiting for the render lock held by ${holderLabel(state)}`,
    `wait for that render to finish, or delete ${lockPathIn(cacheDir)} if no slclip process is rendering`,
  )

const attempt = async (cacheDir: string, options: WaitOptions, startedAt: number, lastReportAt: number, lastHolder: string): Promise<void> => {
  if (await tryCreateLock(cacheDir)) return
  const state = await readLockState(cacheDir)
  if (isClearable(state)) {
    await clearStaleLock(cacheDir, state)
    return attempt(cacheDir, options, startedAt, lastReportAt, lastHolder)
  }
  if (Date.now() - startedAt >= options.timeoutMs) throw timeoutError(cacheDir, state, options.timeoutMs)
  const label = holderLabel(state)
  const shouldReport = label !== lastHolder || Date.now() - lastReportAt >= REPORT_EVERY_MS
  if (shouldReport) options.report(`waiting for the render lock held by ${label}`)
  await sleep(options.pollMs)
  return attempt(cacheDir, options, startedAt, shouldReport ? Date.now() : lastReportAt, label)
}

export const acquireLock = async (cacheDir: string, options: WaitOptions): Promise<void> => {
  await mkdir(cacheDir, { recursive: true })
  return attempt(cacheDir, options, Date.now(), 0, '')
}
