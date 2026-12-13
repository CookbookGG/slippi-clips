import type { Settings } from '../../settings/types.js'
import { ffmpegInstallFix, describeMissing } from '../../encode/installHint.js'
import { probeFfmpeg } from '../../encode/probeFfmpeg.js'
import type { Check } from '../types.js'
import { fail, pass } from '../utils/check.js'

const MINIMUM = [20, 12] as const

const AREA = 'runtime'

const nodeCheck = (): Check => {
  const [major = 0, minor = 0] = process.versions.node.split('.').map(Number)
  const supported = major > MINIMUM[0] || (major === MINIMUM[0] && minor >= MINIMUM[1])
  return supported
    ? pass(AREA, 'node', process.versions.node)
    : fail(AREA, 'node', `${process.versions.node} is older than ${MINIMUM.join('.')}`, 'install Node 20.12 or newer')
}

const ffmpegChecks = async (settings: Settings): Promise<Check[]> => {
  const { value, source } = settings.values.ffmpeg
  const fix = ffmpegInstallFix(settings.platform.id)
  if (value === undefined) return [fail(AREA, 'ffmpeg', 'not found on PATH and not configured', fix)]
  const probe = await probeFfmpeg(value)
  if (!probe.ok) return [fail(AREA, 'ffmpeg', `${probe.problem} (${source})`, fix)]
  const found = pass(AREA, 'ffmpeg', `${probe.version.slice(0, 60)} at ${value} (${source})`)
  const features =
    probe.missing.length === 0
      ? pass(AREA, 'ffmpeg features', 'H.264, WebP, MP4, AVI input and the needed filters are present')
      : fail(AREA, 'ffmpeg features', `missing ${describeMissing(probe.missing)}`, `use a full ffmpeg build: ${fix}`)
  return [found, features]
}

export const runtimeChecks = async (settings: Settings): Promise<Check[]> => [nodeCheck(), ...(await ffmpegChecks(settings))]
