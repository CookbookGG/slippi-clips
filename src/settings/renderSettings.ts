import { SETTING_KEYS, type Resolved, type Settings } from './types.js'

const valueText = (resolved: Resolved<string | string[]>): string =>
  resolved.value === undefined ? '(unset)' : Array.isArray(resolved.value) ? resolved.value.join(', ') : resolved.value

const sourceText = (resolved: Resolved<unknown>): string => (resolved.source === 'unset' ? resolved.origin : `${resolved.source}: ${resolved.origin}`)

const rowOf = (settings: Settings) => (key: (typeof SETTING_KEYS)[number]): string[] => {
  const resolved = settings.values[key] as Resolved<string | string[]>
  return [key, valueText(resolved), `(${sourceText(resolved)})`]
}

const aligned = (rows: string[][]): string[] => {
  const width = Math.max(...rows.map(([name]) => name!.length))
  return rows.map(([name, value, source]) => `${name!.padEnd(width)}  ${value}  ${source}`)
}

export const renderSettings = (settings: Settings): string =>
  [
    `platform: ${settings.platform.id} (${settings.platform.label})${settings.platform.tested ? '' : ' [untested]'}`,
    `config file: ${settings.configPath}`,
    '',
    ...aligned(SETTING_KEYS.map(rowOf(settings))),
  ].join('\n')

export const settingsJson = (settings: Settings): unknown => ({
  platform: settings.platform.id,
  configPath: settings.configPath,
  settings: Object.fromEntries(SETTING_KEYS.map((key) => [key, settings.values[key]])),
})
