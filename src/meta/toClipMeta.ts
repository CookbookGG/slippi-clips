import { stat } from 'node:fs/promises'
import { join } from 'node:path'
import { POSTER_FILE, VIDEO_FILE } from '../encode/encodeClip.js'
import { TOOL_VERSION, type RenderProfile } from '../profile.js'
import type { ClipMeta, MediaFile, RenderJob } from '../types.js'

const mediaFiles = async (directory: string, job: RenderJob, profile: RenderProfile): Promise<MediaFile[]> => {
  const size = { width: profile.width, height: profile.height }
  const bytesOf = async (file: string): Promise<number> => (await stat(join(directory, file))).size
  const frames = job.range.endFrame - job.range.startFrame + 1
  return [
    {
      kind: 'video',
      file: VIDEO_FILE,
      mime: 'video/mp4',
      ...size,
      fps: profile.fps,
      durationMs: Math.round((frames * 1000) / profile.fps),
      bytes: await bytesOf(VIDEO_FILE),
    },
    { kind: 'poster', file: POSTER_FILE, mime: 'image/webp', ...size, bytes: await bytesOf(POSTER_FILE) },
  ]
}

export const toClipMeta = async (directory: string, job: RenderJob, profile: RenderProfile): Promise<ClipMeta> => ({
  hash: job.hash,
  label: job.label,
  source: {
    path: job.replayPath,
    replaySha256: job.replaySha256,
    startFrame: job.range.startFrame,
    endFrame: job.range.endFrame,
    eventFrame: job.range.posterFrame,
    stage: job.info.stage,
    characters: job.info.characters,
  },
  files: await mediaFiles(directory, job, profile),
  poster: POSTER_FILE,
  profile: profile.name,
  overlays: [],
  loop: true,
  createdAt: new Date().toISOString(),
  toolVersion: TOOL_VERSION,
})
