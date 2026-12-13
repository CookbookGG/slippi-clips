import { loadSettingsLenient } from '../settings/loadSettings.js'
import { cacheChecks } from './checks/cache.js'
import { dolphinChecks } from './checks/dolphin.js'
import { platformChecks } from './checks/platform.js'
import { replayChecks } from './checks/replays.js'
import { runtimeChecks } from './checks/runtime.js'
import type { Check, DoctorInput, DoctorReport, Status } from './types.js'

const countBy = (checks: readonly Check[]): Record<Status, number> =>
  checks.reduce<Record<Status, number>>((totals, check) => ({ ...totals, [check.status]: totals[check.status] + 1 }), { pass: 0, warn: 0, fail: 0 })

export const runDoctor = async (input: DoctorInput): Promise<DoctorReport> => {
  const { settings, configError } = await loadSettingsLenient(input.flags)
  const groups = await Promise.all([
    runtimeChecks(settings),
    platformChecks(settings, configError),
    dolphinChecks(settings),
    cacheChecks(settings),
    replayChecks(settings, input.replays),
  ])
  const checks = groups.flat()
  const counts = countBy(checks)
  return { ok: counts.fail === 0, counts, checks }
}
