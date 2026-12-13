import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { InstallLocation } from '../platform/types.js'
import { findOnPath } from '../utils/process/findOnPath.js'
import { underHome } from '../utils/os/homeFolder.js'
import type { SettingValues } from './types.js'

export type DefaultsContext = { install: () => Promise<InstallLocation | null>; env: Record<string, string | undefined> }

export type Default<V> = { value: V | undefined; origin: string }

const readLauncherIso = async (launcherDir: string): Promise<string | undefined> => {
  const text = await readFile(join(launcherDir, 'Settings'), 'utf8').catch(() => '{}')
  try {
    const isoPath = JSON.parse(text)?.settings?.isoPath
    return typeof isoPath === 'string' && isoPath !== '' ? isoPath : undefined
  } catch {
    return undefined
  }
}

export const DEFAULTS: { [K in keyof SettingValues]: (context: DefaultsContext) => Promise<Default<SettingValues[K]>> } = {
  dolphinExe: async ({ install }) => ({ value: (await install())?.exe ?? undefined, origin: 'Slippi Launcher install' }),
  dolphinUserDir: async ({ install }) => ({ value: (await install())?.userDir, origin: 'Slippi Launcher install' }),
  isoPath: async ({ install }) => {
    const location = await install()
    return { value: location === null ? undefined : await readLauncherIso(location.launcherDir), origin: 'Slippi Launcher settings' }
  },
  cacheDir: async ({ env }) => ({ value: join(env.SLCLIP_HOME ?? underHome('.slippi-clips'), 'clips'), origin: 'platform default' }),
  replays: async () => ({ value: undefined, origin: 'not set' }),
  ffmpeg: async () => ({ value: (await findOnPath('ffmpeg')) ?? undefined, origin: 'PATH' }),
}
