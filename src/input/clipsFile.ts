import { z } from 'zod'
import type { ClipRequest } from '../types.js'
import { resolveReplayPaths, type ReplayPaths } from '../replay/locateReplays.js'
import { toLocalPath } from '../platform/index.js'
import { readText } from '../utils/fs/readText.js'

const SUPPORTED_VERSION = 2

const clipsSchema = z.object({
  version: z.literal(SUPPORTED_VERSION),
  clips: z.array(
    z.object({
      file: z.string(),
      startFrame: z.number(),
      endFrame: z.number(),
      label: z.string().nullish(),
      interactionFrame: z.number().optional(),
    }),
  ),
})

export type ClipList = z.infer<typeof clipsSchema> & { truncated?: boolean }

export const parseClipList = (content: string): ClipList => clipsSchema.parse(JSON.parse(content))

export const toRequestsFromList = (list: ClipList, replayPaths: ReplayPaths, padBefore = 0): ClipRequest[] =>
  list.clips.map(({ file, startFrame, endFrame, label }) => ({
    replay: replayPaths[file],
    startFrame,
    endFrame,
    label: label ?? null,
    posterFrame: startFrame + padBefore,
  }))

export const resolveClipList = async (list: ClipList, replayFolders: readonly string[], padBefore = 0): Promise<ClipRequest[]> =>
  toRequestsFromList(list, await resolveReplayPaths(list.clips.map((clip) => clip.file), replayFolders), padBefore)

export const requestsFromClips = async (clipsPath: string, replayFolders: readonly string[]): Promise<ClipRequest[]> =>
  resolveClipList(parseClipList(await readText(await toLocalPath(clipsPath), 'clip list')), replayFolders)
