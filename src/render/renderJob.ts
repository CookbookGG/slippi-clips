import { clipPaths } from '../cache/clipPaths.js'
import { readCached } from '../cache/readCached.js'
import type { RenderEnvironment } from '../config.js'
import type { ClipMeta, RenderJob, RenderResult } from '../types.js'
import { errorMessage } from '../utils/errors/message.js'
import { atomicWrite } from '../utils/fs/atomicWrite.js'
import { renderOne } from './renderOne.js'
import { doneResult, failedJobResult, pendingResult } from './toResult.js'

export type JobOptions = { keepRaw: boolean; dryRun: boolean }

const relabel = async (env: RenderEnvironment, job: RenderJob, meta: ClipMeta): Promise<void> => {
  if (job.label === null || job.label === meta.label) return
  await atomicWrite(clipPaths(env.clipsDir, job.hash).meta, JSON.stringify({ ...meta, label: job.label }, null, 2))
}

export const renderJob = async (env: RenderEnvironment, job: RenderJob, options: JobOptions): Promise<RenderResult> => {
  try {
    const cached = await readCached(clipPaths(env.clipsDir, job.hash))
    if (cached !== null) {
      if (!options.dryRun) await relabel(env, job, cached)
      return doneResult('cached', env.clipsDir, job, cached)
    }
    if (options.dryRun) return pendingResult(job)
    const started = Date.now()
    const meta = await renderOne(env, job, options.keepRaw)
    return { ...doneResult('rendered', env.clipsDir, job, meta), renderSeconds: Math.round((Date.now() - started) / 100) / 10 }
  } catch (error) {
    return failedJobResult(job, errorMessage(error))
  }
}
