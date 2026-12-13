import { once } from '../utils/async/once.js'
import type { InstallLocation, Platform } from '../platform/types.js'
import { DEFAULTS } from './defaults.js'
import { ENV_SOURCES } from './envNames.js'
import type { FileConfig } from './schema.js'
import { SETTING_KEYS, type Flags, type Resolved, type ResolvedSettings, type SettingKey, type SettingValues, type Source } from './types.js'

type Env = Record<string, string | undefined>

export type ResolveInput = { platform: Platform; flags: Flags; env: Env; file: FileConfig; configPath: string }

const found = <V>(value: V | undefined, source: Source, origin: string): Resolved<V> | null => (value === undefined ? null : { value, source, origin })

const fromEnv = <K extends SettingKey>(key: K, env: Env): Resolved<SettingValues[K]> | null => {
  const hit = ENV_SOURCES[key].find(({ name }) => (env[name] ?? '') !== '')
  return hit === undefined ? null : found(hit.parse(env[hit.name]!) as SettingValues[K], 'env', hit.name)
}

const resolveKey = async <K extends SettingKey>(key: K, input: ResolveInput, install: () => Promise<InstallLocation | null>): Promise<Resolved<SettingValues[K]>> => {
  const explicit =
    found(input.flags[key] as SettingValues[K] | undefined, 'flag', `--${key}`) ??
    fromEnv(key, input.env) ??
    found(input.file[key] as SettingValues[K] | undefined, 'file', input.configPath)
  if (explicit !== null) return explicit
  const fallback = await DEFAULTS[key]({ install, env: input.env })
  return fallback.value === undefined ? { value: undefined, source: 'unset', origin: fallback.origin } : { value: fallback.value, source: 'default', origin: fallback.origin }
}

export const resolveSettings = async (input: ResolveInput): Promise<ResolvedSettings> => {
  const install = once(() => input.platform.locateInstall().catch(() => null))
  const entries = await Promise.all(SETTING_KEYS.map(async (key) => [key, await resolveKey(key, input, install)] as const))
  return Object.fromEntries(entries) as ResolvedSettings
}
