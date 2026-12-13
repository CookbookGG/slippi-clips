import { homedir } from 'node:os'
import { getPlatform } from '../platform/index.js'
import { configFilePath } from './configPath.js'
import { readConfigFile } from './readConfigFile.js'
import { resolveSettings } from './resolveSettings.js'
import type { Flags, Settings } from './types.js'

export const configPathFor = async (): Promise<string> =>
  process.env.SLCLIP_CONFIG ?? configFilePath((await getPlatform()).id, process.env, homedir())

export const loadSettings = async (flags: Flags = {}): Promise<Settings> => {
  const platform = await getPlatform()
  const configPath = await configPathFor()
  const file = await readConfigFile(configPath)
  return { platform, configPath, values: await resolveSettings({ platform, flags, env: process.env, file, configPath }) }
}

export type LenientSettings = { settings: Settings; configError: string | null }

export const loadSettingsLenient = async (flags: Flags = {}): Promise<LenientSettings> => {
  const platform = await getPlatform()
  const configPath = await configPathFor()
  const file = await readConfigFile(configPath).then(
    (config) => ({ config, error: null }),
    (error: Error) => ({ config: {}, error: error.message }),
  )
  const values = await resolveSettings({ platform, flags, env: process.env, file: file.config, configPath })
  return { settings: { platform, configPath, values }, configError: file.error }
}
