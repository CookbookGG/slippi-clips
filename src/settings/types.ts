import type { Platform } from '../platform/types.js'

export const SETTING_KEYS = ['dolphinExe', 'dolphinUserDir', 'isoPath', 'cacheDir', 'replays', 'ffmpeg'] as const

export type SettingKey = (typeof SETTING_KEYS)[number]

export type SettingValues = {
  dolphinExe: string
  dolphinUserDir: string
  isoPath: string
  cacheDir: string
  replays: string[]
  ffmpeg: string
}

export type Source = 'flag' | 'env' | 'file' | 'default'

export type Resolved<V> = { value: V | undefined; source: Source | 'unset'; origin: string }

export type ResolvedSettings = { [K in SettingKey]: Resolved<SettingValues[K]> }

export type Flags = Partial<SettingValues>

export type Settings = { platform: Platform; configPath: string; values: ResolvedSettings }
