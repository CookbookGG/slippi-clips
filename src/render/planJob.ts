import { clipHash } from '../cache/clipHash.js'
import type { RenderEnvironment } from '../config.js'
import { web720 } from '../profile.js'
import { readReplayInfo } from '../replay/readReplayInfo.js'
import type { ClipRequest, RenderJob } from '../types.js'
import { sha256File } from '../utils/hash/sha256.js'
import { userError } from '../utils/errors/userError.js'
import { exists } from '../utils/fs/exists.js'
import { planFrames } from './planFrames.js'

export const planJob = async (env: RenderEnvironment, request: ClipRequest): Promise<RenderJob> => {
  const replayPath = await env.platform.toLocalPath(request.replay)
  if (!(await exists(replayPath))) throw userError(`replay file not found: ${replayPath}`, 'check the replay path')
  const replaySha256 = await sha256File(replayPath)
  const info = readReplayInfo(replayPath)
  const range = planFrames(request.startFrame, request.endFrame, request.posterFrame, info.lastFrame)
  const hash = clipHash({ replaySha256, range, profile: web720, dolphinFingerprint: env.dolphinFingerprint })
  return { hash, label: request.label, replayPath, replaySha256, range, info }
}
