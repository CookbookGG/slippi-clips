import { delay } from '../../utils/async/delay.js'
import type { DolphinProcess } from '../types.js'

const POLL_MS = 100

export const pollWhileRunning = async (process: DolphinProcess, seconds: number, action: () => Promise<unknown>): Promise<void> => {
  const deadline = Date.now() + seconds * 1000
  const running = { value: true }
  void process.exited.then(
    () => void (running.value = false),
    () => void (running.value = false),
  )
  const step = async (): Promise<void> => {
    if (!running.value || Date.now() >= deadline) return
    await action().catch(() => undefined)
    await delay(POLL_MS)
    return step()
  }
  return step()
}
