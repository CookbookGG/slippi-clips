import { readFile } from 'node:fs/promises'
import { z } from 'zod'
import type { ClipRequest } from '../types.js'
import { toWslPath } from '../utils/paths/wsl.js'

const queueSchema = z.object({
  queue: z.array(
    z.object({
      path: z.string(),
      startFrame: z.number().default(-123),
      endFrame: z.number().default(Number.MAX_SAFE_INTEGER),
      label: z.string().nullish(),
    }),
  ),
})

export const requestsFromQueue = async (queuePath: string): Promise<ClipRequest[]> => {
  const content = await readFile(await toWslPath(queuePath), 'utf8')
  return queueSchema.parse(JSON.parse(content)).queue.map(({ path, startFrame, endFrame, label }) => ({
    replay: path,
    startFrame,
    endFrame,
    label: label ?? null,
  }))
}
