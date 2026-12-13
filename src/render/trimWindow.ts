import type { FrameRange } from '../types.js'
import { DUMP_END_OFFSET_FRAMES } from './planFrames.js'

export type TrimWindow = { first: number; count: number; poster: number }

const LENGTH_TOLERANCE_FRAMES = 4

export const trimWindow = (timelineFrames: number, range: FrameRange): TrimWindow => {
  const expected = range.queueEnd - range.queueStart - DUMP_END_OFFSET_FRAMES
  if (Math.abs(timelineFrames - expected) > LENGTH_TOLERANCE_FRAMES)
    throw new Error(`frame dump spans ${timelineFrames} frames, expected about ${expected}; the trim point cannot be trusted`)
  const lastDumpedFrame = range.queueEnd - DUMP_END_OFFSET_FRAMES
  const indexOf = (frame: number): number => timelineFrames - 1 - (lastDumpedFrame - frame)
  const first = indexOf(range.startFrame)
  if (first < 0) throw new Error(`frame dump is missing the first ${-first} frames of the clip`)
  return { first, count: range.endFrame - range.startFrame + 1, poster: indexOf(range.posterFrame) }
}
