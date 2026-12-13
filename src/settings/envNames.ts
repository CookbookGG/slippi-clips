import { delimiter, join } from 'node:path'
import type { SettingKey, SettingValues } from './types.js'

type EnvSource<K extends SettingKey> = { name: string; parse: (raw: string) => SettingValues[K] }

const text = (raw: string): string => raw

const asList = (raw: string): string[] => raw.split(delimiter).filter((folder) => folder !== '')

const legacyPlaybackExe = (raw: string): string => join(raw, 'Slippi Dolphin.exe')

export const ENV_SOURCES: { [K in SettingKey]: EnvSource<K>[] } = {
  dolphinExe: [
    { name: 'SLCLIP_DOLPHIN_EXE', parse: text },
    { name: 'SLCLIP_PLAYBACK_DIR', parse: legacyPlaybackExe },
  ],
  dolphinUserDir: [{ name: 'SLCLIP_DOLPHIN_USER_DIR', parse: text }],
  isoPath: [{ name: 'SLCLIP_ISO', parse: text }],
  cacheDir: [
    { name: 'SLCLIP_CACHE_DIR', parse: text },
    { name: 'SLCLIP_DIR', parse: text },
  ],
  replays: [{ name: 'SLCLIP_REPLAYS', parse: asList }],
  ffmpeg: [{ name: 'SLCLIP_FFMPEG', parse: text }],
}
