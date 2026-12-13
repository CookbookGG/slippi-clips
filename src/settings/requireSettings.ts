import { ffmpegInstallFix, describeMissing } from '../encode/installHint.js'
import { probeFfmpeg } from '../encode/probeFfmpeg.js'
import { exists } from '../utils/fs/exists.js'
import { userError } from '../utils/errors/userError.js'
import type { Settings } from './types.js'

const describe = (settings: Settings, key: 'dolphinExe' | 'isoPath'): string => {
  const { source, origin } = settings.values[key]
  return source === 'unset' ? 'not set' : `from ${source} ${origin}`
}

export const requireDolphinExe = async (settings: Settings): Promise<string> => {
  const { value } = settings.values.dolphinExe
  if (value === undefined)
    throw userError('Slippi playback Dolphin not found', 'install Slippi Launcher and open it once so it downloads playback Dolphin, or set dolphinExe in the config file (see slclip config)')
  if (!(await exists(await settings.platform.toLocalPath(value))))
    throw userError(`Dolphin executable does not exist: ${value} (${describe(settings, 'dolphinExe')})`, 'correct dolphinExe or SLCLIP_DOLPHIN_EXE, or reinstall playback Dolphin from Slippi Launcher')
  return value
}

export const requireIsoPath = async (settings: Settings): Promise<string> => {
  const { value } = settings.values.isoPath
  if (value === undefined) throw userError('no Melee ISO is configured', 'set the ISO in Slippi Launcher, or set isoPath in the config file or SLCLIP_ISO')
  if (!(await exists(await settings.platform.toLocalPath(value))))
    throw userError(`the Melee ISO does not exist: ${value} (${describe(settings, 'isoPath')})`, 'correct isoPath or SLCLIP_ISO, or fix the ISO path in Slippi Launcher')
  return value
}

export const requireFfmpeg = async (settings: Settings): Promise<string> => {
  const { value } = settings.values.ffmpeg
  const fix = ffmpegInstallFix(settings.platform.id)
  if (value === undefined) throw userError('ffmpeg was not found on PATH', fix)
  const probe = await probeFfmpeg(value)
  if (!probe.ok) throw userError(probe.problem, fix)
  if (probe.missing.length > 0) throw userError(`this ffmpeg lacks ${describeMissing(probe.missing)}`, `use a full ffmpeg build: ${fix}`)
  return value
}
