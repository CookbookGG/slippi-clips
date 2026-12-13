import { readFile } from 'node:fs/promises'
import { userError } from '../utils/errors/userError.js'
import type { PlatformId } from './types.js'

const isWsl = async (): Promise<boolean> => /microsoft/i.test(await readFile('/proc/version', 'utf8').catch(() => ''))

export const detectPlatformId = async (): Promise<PlatformId> => {
  if (process.platform === 'win32' || process.platform === 'darwin') return process.platform
  if (process.platform === 'linux') return (await isWsl()) ? 'wsl' : 'linux'
  throw userError(`unsupported platform ${process.platform}`, 'run slippi-clips on Windows, macOS, Linux or WSL')
}
