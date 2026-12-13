import { run } from '../../utils/process/run.js'
import { pollWhileRunning } from '../shared/pollWhileRunning.js'
import type { DolphinProcess } from '../types.js'

export const minimizeWithXdotool = (process: DolphinProcess, seconds: number): Promise<void> =>
  process.pid === undefined
    ? Promise.resolve()
    : pollWhileRunning(process, seconds, () => run('xdotool', ['search', '--onlyvisible', '--pid', String(process.pid), 'windowminimize', '%@']))
