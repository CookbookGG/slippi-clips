import { readLockState, lockPathIn } from '../../lock/lockFile.js'
import { describeHolder } from '../../lock/describeHolder.js'
import type { Settings } from '../../settings/types.js'
import { isWritableDirectory } from '../../utils/fs/isWritableDirectory.js'
import type { Check } from '../types.js'
import { fail, pass, warn } from '../utils/check.js'

const AREA = 'cache'

const cacheDirCheck = async (settings: Settings, dir: string): Promise<Check> =>
  (await isWritableDirectory(dir))
    ? pass(AREA, 'cache folder', `${dir} is writable (${settings.values.cacheDir.source})`)
    : fail(AREA, 'cache folder', `${dir} is not writable`, 'set cacheDir / SLCLIP_CACHE_DIR to a writable folder')

const lockCheck = async (dir: string): Promise<Check> => {
  const state = await readLockState(dir)
  if (state.kind === 'free') return pass(AREA, 'render lock', 'free')
  if (state.kind === 'held') return warn(AREA, 'render lock', `held by ${describeHolder(state.holder)}`, 'wait for that render to finish; new renders queue behind it')
  if (state.kind === 'stale') return warn(AREA, 'render lock', `stale lock from dead ${describeHolder(state.holder)}`, `it clears itself on the next render, or delete ${lockPathIn(dir)}`)
  return warn(AREA, 'render lock', 'lock file is unreadable', `it clears itself on the next render, or delete ${lockPathIn(dir)}`)
}

export const cacheChecks = async (settings: Settings): Promise<Check[]> => {
  const value = settings.values.cacheDir.value
  if (value === undefined) return [fail(AREA, 'cache folder', 'not configured', 'set cacheDir in the config file')]
  const dir = await settings.platform.toLocalPath(value)
  const writable = await cacheDirCheck(settings, dir)
  return writable.status === 'pass' ? [writable, await lockCheck(dir)] : [writable]
}
