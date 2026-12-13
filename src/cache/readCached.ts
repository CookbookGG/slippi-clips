import { readFile } from 'node:fs/promises'
import type { ClipMeta } from '../types.js'
import type { ClipPaths } from './clipPaths.js'

export const readCached = (paths: ClipPaths): Promise<ClipMeta | null> =>
  readFile(paths.meta, 'utf8').then(
    (content) => JSON.parse(content) as ClipMeta,
    () => null,
  )
