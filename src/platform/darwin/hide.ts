import { run } from '../../utils/process/run.js'
import { pollWhileRunning } from '../shared/pollWhileRunning.js'
import type { DolphinProcess } from '../types.js'

const hideScript = (pid: number): string => `tell application "System Events" to set visible of (every process whose unix id is ${pid}) to false`

export const hideWithOsascript = (process: DolphinProcess, seconds: number): Promise<void> =>
  process.pid === undefined ? Promise.resolve() : pollWhileRunning(process, seconds, () => run('osascript', ['-e', hideScript(process.pid!)]))
