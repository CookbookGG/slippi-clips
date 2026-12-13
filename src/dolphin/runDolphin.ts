import type { DolphinProcess, LaunchSpec, Platform } from '../platform/types.js'
import { delay } from '../utils/async/delay.js'
import { stopOnTermination } from './stopOnTermination.js'
import { watchPlayback } from './watchPlayback.js'

export type DolphinRun = {
  platform: Platform
  spec: Omit<LaunchSpec, 'onLine'>
  endFrame: number
  timeoutMs: number
  hideSeconds: number | null
}

const GRACE_AFTER_END_MS = 1500

const EXIT_WAIT_MS = 15000

const hideInBackground = (options: DolphinRun, spec: LaunchSpec, dolphin: DolphinProcess): void => {
  if (options.hideSeconds === null) return
  void options.platform.hideWindows(spec, dolphin, options.hideSeconds).catch((error) => console.error(`could not hide Dolphin: ${error}`))
}

export const runDolphin = async (options: DolphinRun): Promise<void> => {
  const watch = watchPlayback(options.endFrame)
  const spec = { ...options.spec, onLine: watch.onLine }
  await options.platform.stopLeftovers(spec.exe)
  const dolphin = await options.platform.launch(spec)
  const unregister = stopOnTermination(dolphin)
  hideInBackground(options, spec, dolphin)
  const finished = watch.reachedEnd.then(() => delay(GRACE_AFTER_END_MS))
  try {
    await Promise.race([finished, dolphin.exited, delay(options.timeoutMs)])
  } finally {
    unregister()
    await dolphin.stop()
    await Promise.race([dolphin.exited, delay(EXIT_WAIT_MS).then(dolphin.abandon)])
  }
  const lastFrame = watch.lastFrame()
  if (lastFrame === undefined || lastFrame < options.endFrame)
    throw new Error(`Dolphin stopped at frame ${lastFrame ?? 'none'} before reaching frame ${options.endFrame}`)
}
