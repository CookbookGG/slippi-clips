import type { RenderProfile } from '../profile.js'
import { run } from '../utils/process/run.js'
import { countFramesArgs } from './ffmpegArgs.js'

export const countTimelineFrames = async (ffmpeg: string, input: string, profile: RenderProfile): Promise<number> => {
  const progress = await run(ffmpeg, countFramesArgs(input, profile))
  const last = [...progress.matchAll(/^frame=(\d+)/gm)].at(-1)?.[1]
  if (last === undefined) throw new Error(`could not count frames in ${input}`)
  return Number(last)
}
