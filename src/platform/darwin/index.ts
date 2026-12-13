import { join, resolve } from 'node:path'
import { underHome } from '../../utils/os/homeFolder.js'
import { userError } from '../../utils/errors/userError.js'
import { playbackArgs, privateUserArgs } from '../shared/dolphinArgs.js'
import { launchNative } from '../shared/launchNative.js'
import type { InstallLocation, Platform } from '../types.js'
import { findDarwinDolphinExe } from './findDolphinExe.js'
import { hideWithOsascript } from './hide.js'

const launcherDir = (): string => underHome('Library', 'Application Support', 'Slippi Launcher')

const locateInstall = async (): Promise<InstallLocation> => ({
  launcherDir: launcherDir(),
  exe: await findDarwinDolphinExe(join(launcherDir(), 'playback')),
  userDir: underHome('Library', 'Application Support', 'com.project-slippi.dolphin', 'playback', 'User'),
})

const identity = async (path: string): Promise<string> => resolve(path)

export const darwin: Platform = {
  id: 'darwin',
  label: 'macOS',
  tested: false,
  clonesInstall: false,
  locateInstall,
  defaultRenderRoot: async () => underHome('Library', 'Caches', 'slippi-clips', 'render'),
  assertRenderRoot: (path) => {
    if (!path.startsWith('/')) throw userError(`the render root must be an absolute path, got ${path}`, 'set SLCLIP_RENDER_ROOT to an absolute folder')
  },
  workerExe: (exe) => exe,
  toLocalPath: identity,
  toDolphinPath: identity,
  isReplayReachable: () => true,
  stopLeftovers: async () => undefined,
  launch: async (spec) => launchNative(spec, [...privateUserArgs(spec), ...playbackArgs(spec)], true),
  hideWindows: (_spec, process, seconds) => hideWithOsascript(process, seconds),
}
