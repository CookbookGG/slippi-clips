import { join } from 'node:path'
import type { InstallLocation } from '../types.js'
import { findWindowsDolphinExe } from '../windows/findDolphinExe.js'
import { locateWindowsFolders } from './locateWindowsFolders.js'

export const locateWslInstall = async (): Promise<InstallLocation> => {
  const launcherDir = join((await locateWindowsFolders()).appData, 'Slippi Launcher')
  const playbackDir = join(launcherDir, 'playback')
  return { launcherDir, exe: await findWindowsDolphinExe(playbackDir), userDir: join(playbackDir, 'User') }
}
