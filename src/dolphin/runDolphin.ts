import { join } from 'node:path'
import { DOLPHIN_EXE } from '../config.js'
import { delay } from '../utils/async/delay.js'
import { spawnLines } from '../utils/process/spawnLines.js'
import { watchPlayback } from './watchPlayback.js'

export type DolphinRun = {
  workerDir: string
  windowsQueuePath: string
  windowsIsoPath: string
  endFrame: number
  timeoutMs: number
  kill: () => Promise<void>
}

const GRACE_AFTER_END_MS = 1500

const EXIT_WAIT_MS = 15000

const startDolphin = (options: DolphinRun, onLine: (line: string) => void) =>
  spawnLines(
    join(options.workerDir, DOLPHIN_EXE),
    ['-i', options.windowsQueuePath, '-e', options.windowsIsoPath, '-b', '--cout'],
    options.workerDir,
    onLine,
  )

export const runDolphin = async (options: DolphinRun): Promise<void> => {
  const watch = watchPlayback(options.endFrame)
  const dolphin = startDolphin(options, watch.onLine)
  const finished = watch.reachedEnd.then(() => delay(GRACE_AFTER_END_MS))
  try {
    await Promise.race([finished, dolphin.exited, delay(options.timeoutMs)])
  } finally {
    await options.kill()
    await Promise.race([dolphin.exited, delay(EXIT_WAIT_MS).then(dolphin.abandon)])
  }
  const lastFrame = watch.lastFrame()
  if (lastFrame === undefined || lastFrame < options.endFrame)
    throw new Error(`Dolphin stopped at frame ${lastFrame ?? 'none'} before reaching frame ${options.endFrame}`)
}
