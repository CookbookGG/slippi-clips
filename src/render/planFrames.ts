import type { FrameRange } from '../types.js'

export const FIRST_REPLAY_FRAME = -123

const HEAD_LOSS_FRAMES = 3

export const DUMP_END_OFFSET_FRAMES = 2

const MARGIN_FRAMES = 30

const MAX_CLIP_FRAMES = 3600

const clamp = (value: number, low: number, high: number): number => Math.min(high, Math.max(low, value))

export const planFrames = (startFrame: number, endFrame: number, posterFrame: number | undefined, lastFrame: number): FrameRange => {
  const firstRenderable = FIRST_REPLAY_FRAME + HEAD_LOSS_FRAMES
  const lastRenderable = lastFrame - DUMP_END_OFFSET_FRAMES
  if (endFrame < startFrame || startFrame > lastRenderable || endFrame < firstRenderable)
    throw new Error(`frames ${startFrame}..${endFrame} are not inside the game (${firstRenderable}..${lastRenderable})`)
  const start = clamp(Math.trunc(startFrame), firstRenderable, lastRenderable)
  const end = clamp(Math.trunc(endFrame), start, lastRenderable)
  if (end - start + 1 > MAX_CLIP_FRAMES) throw new Error(`clip is ${end - start + 1} frames; the limit is ${MAX_CLIP_FRAMES}`)
  return {
    startFrame: start,
    endFrame: end,
    posterFrame: clamp(Math.trunc(posterFrame ?? (start + end) / 2), start, end),
    queueStart: Math.max(FIRST_REPLAY_FRAME, start - MARGIN_FRAMES),
    queueEnd: Math.min(lastFrame, end + MARGIN_FRAMES),
  }
}
