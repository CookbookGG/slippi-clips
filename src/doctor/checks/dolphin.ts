import type { Settings } from '../../settings/types.js'
import { exists } from '../../utils/fs/exists.js'
import { isDirectory } from '../../utils/fs/isDirectory.js'
import type { Check } from '../types.js'
import { fail, pass, warn } from '../utils/check.js'

const AREA = 'dolphin'

const sourceNote = (settings: Settings, key: 'dolphinExe' | 'dolphinUserDir' | 'isoPath'): string => `${settings.values[key].source}: ${settings.values[key].origin}`

const exeCheck = async (settings: Settings): Promise<Check> => {
  const { value } = settings.values.dolphinExe
  if (value === undefined)
    return fail(AREA, 'Dolphin executable', 'Slippi playback Dolphin was not found', 'install Slippi Launcher and open it once, or set dolphinExe in the config file')
  return (await exists(await settings.platform.toLocalPath(value)))
    ? pass(AREA, 'Dolphin executable', `${value} (${sourceNote(settings, 'dolphinExe')})`)
    : fail(AREA, 'Dolphin executable', `${value} does not exist (${sourceNote(settings, 'dolphinExe')})`, 'correct dolphinExe / SLCLIP_DOLPHIN_EXE, or reinstall playback Dolphin from Slippi Launcher')
}

const userDirCheck = async (settings: Settings): Promise<Check> => {
  const { value } = settings.values.dolphinUserDir
  if (value === undefined) return warn(AREA, 'Dolphin user folder', 'not found', 'open Slippi Launcher once, or set dolphinUserDir (renders use a private folder, so this is informational)')
  return (await isDirectory(await settings.platform.toLocalPath(value)))
    ? pass(AREA, 'Dolphin user folder', `${value} (${sourceNote(settings, 'dolphinUserDir')})`)
    : warn(AREA, 'Dolphin user folder', `${value} does not exist yet`, 'start playback Dolphin once from Slippi Launcher, or set dolphinUserDir')
}

const isoCheck = async (settings: Settings): Promise<Check> => {
  const { value } = settings.values.isoPath
  if (value === undefined) return fail(AREA, 'Melee ISO', 'no ISO configured', 'set the ISO in Slippi Launcher, or set isoPath in the config file or SLCLIP_ISO')
  return (await exists(await settings.platform.toLocalPath(value)))
    ? pass(AREA, 'Melee ISO', `${value} (${sourceNote(settings, 'isoPath')})`)
    : fail(AREA, 'Melee ISO', `${value} does not exist (${sourceNote(settings, 'isoPath')})`, 'correct isoPath / SLCLIP_ISO, or fix the ISO path in Slippi Launcher')
}

export const dolphinChecks = async (settings: Settings): Promise<Check[]> => Promise.all([exeCheck(settings), userDirCheck(settings), isoCheck(settings)])
