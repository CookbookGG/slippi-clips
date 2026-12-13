import { findInFolder } from '../shared/findInstall.js'

const PREFERRED = 'slippi dolphin.exe'

export const findWindowsDolphinExe = async (playbackDir: string): Promise<string | null> =>
  (await findInFolder(playbackDir, (name) => name.toLowerCase() === PREFERRED)) ??
  findInFolder(playbackDir, (name) => name.toLowerCase().endsWith('dolphin.exe'))
