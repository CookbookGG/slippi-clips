import { stat } from 'node:fs/promises'
import type { Settings } from '../../settings/types.js'
import type { Check } from '../types.js'
import { fail, pass, warn } from '../utils/check.js'

const AREA = 'platform'

const platformCheck = ({ platform }: Settings): Check =>
  platform.tested
    ? pass(AREA, 'platform', `${platform.id}: ${platform.label}`)
    : warn(AREA, 'platform', `${platform.id}: ${platform.label} (support is untested)`, 'report problems; every platform path can be overridden in the config file')

const configCheck = async (settings: Settings, configError: string | null): Promise<Check> => {
  if (configError !== null) return fail(AREA, 'config file', configError.split('\n')[0]!, configError.split('fix: ')[1] ?? 'fix or delete the config file')
  const present = await stat(settings.configPath).then(
    () => true,
    () => false,
  )
  return pass(AREA, 'config file', present ? settings.configPath : `${settings.configPath} (not created, defaults in use)`)
}

export const platformChecks = async (settings: Settings, configError: string | null): Promise<Check[]> => [platformCheck(settings), await configCheck(settings, configError)]
