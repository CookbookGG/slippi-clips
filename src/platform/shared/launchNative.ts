import { killProcessTree } from '../../utils/process/killTree.js'
import { spawnLines } from '../../utils/process/spawnLines.js'
import type { DolphinProcess, LaunchSpec } from '../types.js'

export const launchNative = (spec: LaunchSpec, args: string[], detached: boolean): DolphinProcess => {
  const child = spawnLines(spec.exe, args, spec.workerDir, spec.onLine, detached)
  const stopSync = (): void => killProcessTree(child.pid)
  return { pid: child.pid, exited: child.exited, stop: async () => stopSync(), stopSync, abandon: child.abandon }
}
