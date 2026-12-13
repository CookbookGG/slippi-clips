import { mkdir } from 'node:fs/promises'
import type { Platform } from './platform/types.js'
import { requireDolphinExe, requireFfmpeg, requireIsoPath } from './settings/requireSettings.js'
import type { Settings } from './settings/types.js'
import { userError } from './utils/errors/userError.js'
import { fingerprintExe } from './utils/fs/fingerprint.js'

export type RenderEnvironment = {
  platform: Platform
  renderRoot: string
  clipsDir: string
  dolphinExe: string
  isoPath: string
  ffmpeg: string
  dolphinFingerprint: string
  showWindow: boolean
}

const resolveRenderRoot = async (platform: Platform): Promise<string> => {
  const renderRoot = process.env.SLCLIP_RENDER_ROOT ?? (await platform.defaultRenderRoot())
  platform.assertRenderRoot(renderRoot)
  await mkdir(renderRoot, { recursive: true })
  return renderRoot
}

const resolveClipsDir = async (settings: Settings): Promise<string> => {
  const clipsDir = await settings.platform.toLocalPath(settings.values.cacheDir.value!)
  await mkdir(clipsDir, { recursive: true }).catch((error: Error) => {
    throw userError(`cannot create the cache folder ${clipsDir}: ${error.message}`, 'set cacheDir (or SLCLIP_CACHE_DIR) to a writable folder')
  })
  return clipsDir
}

export const resolveEnvironment = async (settings: Settings): Promise<RenderEnvironment> => {
  const { platform } = settings
  const dolphinExe = await platform.toLocalPath(await requireDolphinExe(settings))
  const isoPath = await requireIsoPath(settings)
  const ffmpeg = await requireFfmpeg(settings)
  return {
    platform,
    renderRoot: await resolveRenderRoot(platform),
    clipsDir: await resolveClipsDir(settings),
    dolphinExe,
    isoPath: await platform.toDolphinPath(await platform.toLocalPath(isoPath)),
    ffmpeg,
    dolphinFingerprint: await fingerprintExe(dolphinExe),
    showWindow: process.env.SLCLIP_SHOW_WINDOW === '1',
  }
}
