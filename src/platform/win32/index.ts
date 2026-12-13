import { basename, join, resolve } from 'node:path'
import { userError } from '../../utils/errors/userError.js'
import { underHome } from '../../utils/os/homeFolder.js'
import { playbackArgs } from '../shared/dolphinArgs.js'
import { launchNative } from '../shared/launchNative.js'
import type { InstallLocation, Platform } from '../types.js'
import { findWindowsDolphinExe } from '../windows/findDolphinExe.js'
import { hideWithPowershell } from '../windows/hideWithPowershell.js'

const appData = (): string => process.env.APPDATA ?? underHome('AppData', 'Roaming')

const localAppData = (): string => process.env.LOCALAPPDATA ?? underHome('AppData', 'Local')

const locateInstall = async (): Promise<InstallLocation> => {
  const launcherDir = join(appData(), 'Slippi Launcher')
  const playbackDir = join(launcherDir, 'playback')
  return { launcherDir, exe: await findWindowsDolphinExe(playbackDir), userDir: join(playbackDir, 'User') }
}

const identity = async (path: string): Promise<string> => resolve(path)

export const win32: Platform = {
  id: 'win32',
  label: 'native Windows',
  tested: false,
  clonesInstall: true,
  locateInstall,
  defaultRenderRoot: async () => join(localAppData(), 'slippi-clips', 'render'),
  assertRenderRoot: (path) => {
    if (!/^[a-zA-Z]:[\\/]/.test(path)) throw userError(`the render root must be an absolute Windows path, got ${path}`, 'set SLCLIP_RENDER_ROOT to a folder such as C:\\slippi-clips\\render')
  },
  workerExe: (exe, workerDir) => join(workerDir, basename(exe)),
  toLocalPath: identity,
  toDolphinPath: identity,
  isReplayReachable: () => true,
  stopLeftovers: async () => undefined,
  launch: async (spec) => launchNative(spec, playbackArgs(spec), false),
  hideWindows: (spec, _process, seconds) => hideWithPowershell(spec.workerDir, spec.exe, seconds, identity),
}
