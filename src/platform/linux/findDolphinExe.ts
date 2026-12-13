import { findInFolder } from '../shared/findInstall.js'

const isPlaybackAppImage = (name: string): boolean => name.startsWith('Slippi_Playback') && name.endsWith('AppImage')

export const findLinuxDolphinExe = async (playbackDir: string): Promise<string | null> =>
  (await findInFolder(playbackDir, isPlaybackAppImage)) ?? findInFolder(playbackDir, (name) => name.endsWith('dolphin-emu'))
