import type { DolphinProcess } from '../platform/types.js'

const SIGNALS = ['SIGINT', 'SIGTERM', 'SIGHUP'] as const

export const stopOnTermination = (dolphin: DolphinProcess): (() => void) => {
  const handler = (): void => {
    dolphin.stopSync()
    setImmediate(() => process.exit(130))
  }
  SIGNALS.forEach((signal) => process.once(signal, handler))
  return () => SIGNALS.forEach((signal) => process.off(signal, handler))
}
