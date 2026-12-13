import { appendFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { ClipMeta } from '../types.js'

export const appendManifest = (clipsDir: string, meta: ClipMeta): Promise<void> =>
  appendFile(join(clipsDir, 'manifest.jsonl'), `${JSON.stringify(meta)}\n`)
