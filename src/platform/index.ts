import { once } from '../utils/async/once.js'
import { detectPlatformId } from './detect.js'
import { darwin } from './darwin/index.js'
import { linux } from './linux/index.js'
import type { Platform, PlatformId } from './types.js'
import { win32 } from './win32/index.js'
import { wsl } from './wsl/index.js'

const PLATFORMS: Record<PlatformId, Platform> = { wsl, win32, linux, darwin }

export const getPlatform = once(async () => PLATFORMS[await detectPlatformId()])

export const toLocalPath = async (path: string): Promise<string> => (await getPlatform()).toLocalPath(path)

export type { Platform, PlatformId } from './types.js'
