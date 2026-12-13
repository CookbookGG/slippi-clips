import { clipPaths } from '../cache/clipPaths.js'
import type { ClipMeta, RenderJob, RenderResult } from '../types.js'

const base = (job: RenderJob): Pick<RenderResult, 'label' | 'replay' | 'hash' | 'startFrame' | 'endFrame'> => ({
  label: job.label,
  replay: job.replayPath,
  hash: job.hash,
  startFrame: job.range.startFrame,
  endFrame: job.range.endFrame,
})

const bytesOf = (meta: ClipMeta, kind: 'video' | 'poster'): number | undefined => meta.files.find((file) => file.kind === kind)?.bytes

export const doneResult = (status: 'rendered' | 'cached', clipsDir: string, job: RenderJob, meta: ClipMeta): RenderResult => {
  const { video, poster, meta: metaPath } = clipPaths(clipsDir, job.hash)
  return { status, ...base(job), video, poster, meta: metaPath, videoBytes: bytesOf(meta, 'video'), posterBytes: bytesOf(meta, 'poster') }
}

export const pendingResult = (job: RenderJob): RenderResult => {
  const frames = job.range.queueEnd - job.range.queueStart
  return { status: 'pending', ...base(job), estimatedSeconds: Math.round(6 + frames / 45 + frames / 100) }
}

export const failedJobResult = (job: RenderJob, error: string): RenderResult => ({ status: 'failed', ...base(job), error })
