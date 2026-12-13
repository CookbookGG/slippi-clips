import { z } from 'zod'

export const MAX_MCP_CLIPS = 10

export const renderClipsInput = {
  clips: z
    .array(
      z.object({
        replay: z.string().describe('path to the .slp file, WSL or Windows form'),
        startFrame: z.number().int(),
        endFrame: z.number().int(),
        label: z.string().optional(),
        posterFrame: z.number().int().optional(),
      }),
    )
    .optional(),
  clipsPath: z.string().optional().describe('clip list JSON, as written by slippi-query clips --out (version 2, file names)'),
  queuePath: z.string().optional().describe('Dolphin playback queue JSON'),
  sql: z.string().optional().describe('SELECT returning file, start_frame and optionally end_frame and label, run against the slippi-query index'),
  replays: z.array(z.string()).optional().describe('folders to search for the replay files named by clipsPath or sql results; defaults to the configured replays (SLCLIP_REPLAYS or the config file)'),
  padBefore: z.number().int().min(0).optional(),
  padAfter: z.number().int().min(0).optional(),
  maxClips: z.number().int().min(1).max(MAX_MCP_CLIPS).optional(),
  dryRun: z.boolean().optional().describe('list hashes, cache hits and estimated seconds without rendering'),
}
