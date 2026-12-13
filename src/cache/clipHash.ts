import { PIPELINE_VERSION, type RenderProfile } from '../profile.js'
import type { FrameRange } from '../types.js'
import { sha256 } from '../utils/hash/sha256.js'

export type HashInput = { replaySha256: string; range: FrameRange; profile: RenderProfile; dolphinFingerprint: string }

export const clipHash = ({ replaySha256, range, profile, dolphinFingerprint }: HashInput): string =>
  sha256(
    JSON.stringify({
      pipelineVersion: PIPELINE_VERSION,
      replaySha256,
      startFrame: range.startFrame,
      endFrame: range.endFrame,
      posterFrame: range.posterFrame,
      profile,
      dolphinFingerprint,
    }),
  ).slice(0, 16)
