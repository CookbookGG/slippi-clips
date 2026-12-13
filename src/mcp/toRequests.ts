import { z } from 'zod'
import { requestsFromClips } from '../input/clipsFile.js'
import { requestsFromQuery } from '../input/query.js'
import { requestsFromQueue } from '../input/queueFile.js'
import type { ClipRequest } from '../types.js'
import { MAX_MCP_CLIPS, renderClipsInput } from './schema.js'

export type RenderClipsArgs = z.infer<z.ZodObject<typeof renderClipsInput>>

export type LimitedRequests = { requests: ClipRequest[]; truncated: boolean }

const limited = (requests: ClipRequest[], limit: number): LimitedRequests => ({
  requests: requests.slice(0, limit),
  truncated: requests.length > limit,
})

export const toRequests = async (args: RenderClipsArgs, defaultReplays: string[]): Promise<LimitedRequests> => {
  const { clips, clipsPath, queuePath, sql } = args
  const replays = args.replays ?? defaultReplays
  const limit = args.maxClips ?? MAX_MCP_CLIPS
  if ([clips, clipsPath, queuePath, sql].filter((source) => source !== undefined).length !== 1)
    throw new Error('pass exactly one of clips, clipsPath, queuePath or sql')
  if (clips !== undefined) return limited(clips.map((clip) => ({ ...clip, label: clip.label ?? null })), limit)
  if (clipsPath !== undefined) return limited(await requestsFromClips(clipsPath, replays), limit)
  if (queuePath !== undefined) return limited(await requestsFromQueue(queuePath), limit)
  return requestsFromQuery({ sql: sql!, replays, padBefore: args.padBefore, padAfter: args.padAfter, maxClips: limit })
}
