import type { PlatformId } from '../platform/types.js'

const COMMANDS: Record<PlatformId, string> = {
  wsl: 'sudo apt install ffmpeg',
  linux: 'sudo apt install ffmpeg',
  darwin: 'brew install ffmpeg',
  win32: 'winget install ffmpeg',
}

export const ffmpegInstallFix = (platform: PlatformId): string =>
  `install ffmpeg (${COMMANDS[platform]}), or set ffmpeg in the config file or SLCLIP_FFMPEG to its path`

export const describeMissing = (missing: { name: string; why: string }[]): string => missing.map((feature) => `${feature.name} (${feature.why})`).join(', ')
