import { join, resolve } from 'node:path'
import { userError } from '../../utils/errors/userError.js'
import { underHome } from '../../utils/os/homeFolder.js'
import { playbackArgs, privateUserArgs } from '../shared/dolphinArgs.js'
import { launchNative } from '../shared/launchNative.js'
import type { InstallLocation, Platform } from '../types.js'
import { findLinuxDolphinExe } from './findDolphinExe.js'
import { minimizeWithXdotool } from './minimize.js'

const configHome = (): string => process.env.XDG_CONFIG_HOME ?? underHome('.config')

const cacheHome = (): string => process.env.XDG_CACHE_HOME ?? underHome('.cache')

const locateInstall = async (): Promise<InstallLocation> => {
  const launcherDir = join(configHome(), 'Slippi Launcher')
  return { launcherDir, exe: await findLinuxDolphinExe(join(launcherDir, 'playback')), userDir: join(configHome(), 'SlippiPlayback') }
}

const identity = async (path: string): Promise<string> => resolve(path)

export const linux: Platform = {
  id: 'linux',
  label: 'Linux',
  tested: false,
  clonesInstall: false,
  locateInstall,
  defaultRenderRoot: async () => join(cacheHome(), 'slippi-clips', 'render'),
  assertRenderRoot: (path) => {
    if (!path.startsWith('/')) throw userError(`the render root must be an absolute path, got ${path}`, 'set SLCLIP_RENDER_ROOT to an absolute folder')
  },
  workerExe: (exe) => exe,
  toLocalPath: identity,
  toDolphinPath: identity,
  isReplayReachable: () => true,
  stopLeftovers: async () => undefined,
  launch: async (spec) => launchNative(spec, [...privateUserArgs(spec), ...playbackArgs(spec)], true),
  hideWindows: (_spec, process, seconds) => minimizeWithXdotool(process, seconds),
}
