import { basename, join } from 'node:path'
import { userError } from '../../utils/errors/userError.js'
import { spawnLines } from '../../utils/process/spawnLines.js'
import { hideWithPowershell } from '../windows/hideWithPowershell.js'
import type { DolphinProcess, LaunchSpec, Platform } from '../types.js'
import { playbackArgs } from '../shared/dolphinArgs.js'
import { locateWslInstall } from './locateInstall.js'
import { locateWindowsFolders } from './locateWindowsFolders.js'
import { isOnWindowsDrive, toWindowsPath, toWslPath } from './paths.js'
import { stopDolphinAt, stopDolphinAtSync, stopLeftoverDolphin } from './stopDolphin.js'

const launch = async (spec: LaunchSpec): Promise<DolphinProcess> => {
  const windowsExe = await toWindowsPath(spec.exe)
  const child = spawnLines(spec.exe, playbackArgs(spec), spec.workerDir, spec.onLine)
  return {
    pid: child.pid,
    exited: child.exited,
    stop: () => stopDolphinAt(windowsExe),
    stopSync: () => stopDolphinAtSync(windowsExe),
    abandon: child.abandon,
  }
}

const hideWindows = async (spec: LaunchSpec, _process: DolphinProcess, seconds: number): Promise<void> =>
  hideWithPowershell(spec.workerDir, await toWindowsPath(spec.exe), seconds, toWindowsPath)

const assertRenderRoot = (path: string): void => {
  if (!isOnWindowsDrive(path))
    throw userError(`the render root must be on a Windows drive, got ${path}`, 'set SLCLIP_RENDER_ROOT to a folder under /mnt/c/')
}

export const wsl: Platform = {
  id: 'wsl',
  label: 'WSL driving Windows Dolphin',
  tested: true,
  clonesInstall: true,
  locateInstall: locateWslInstall,
  defaultRenderRoot: async () => join((await locateWindowsFolders()).localAppData, 'slippi-clips', 'render'),
  assertRenderRoot,
  workerExe: (exe, workerDir) => join(workerDir, basename(exe)),
  toLocalPath: toWslPath,
  toDolphinPath: toWindowsPath,
  isReplayReachable: isOnWindowsDrive,
  stopLeftovers: stopLeftoverDolphin,
  launch,
  hideWindows,
}
