import type { RenderEnvironment } from '../config.js'
import type { ClipRequest, RenderJob, RenderResult } from '../types.js'
import { mapLimit } from '../utils/concurrency/mapLimit.js'
import { errorMessage } from '../utils/errors/message.js'
import { planJob } from './planJob.js'
import { sweepRawDumps } from './rawStore.js'
import { renderJob, type JobOptions } from './renderJob.js'

export type BatchOptions = JobOptions & { jobs: number; onProgress?: (done: number, total: number, result: RenderResult) => void }

type Planned = { request: ClipRequest; job: RenderJob } | { request: ClipRequest; failure: RenderResult }

const PLAN_CONCURRENCY = 4

const plan = (env: RenderEnvironment) => async (request: ClipRequest): Promise<Planned> => {
  try {
    return { request, job: await planJob(env, request) }
  } catch (error) {
    return { request, failure: { status: 'failed', label: request.label, replay: request.replay, error: errorMessage(error) } }
  }
}

const uniqueJobs = (planned: Planned[]): RenderJob[] => {
  const jobs = planned.flatMap((item) => ('job' in item ? [item.job] : []))
  return jobs.filter((job, index) => jobs.findIndex((other) => other.hash === job.hash) === index)
}

const renderUnique = async (env: RenderEnvironment, jobs: RenderJob[], options: BatchOptions): Promise<Map<string, RenderResult>> => {
  const finished: string[] = []
  const entries = await mapLimit(jobs, options.jobs, async (job) => {
    const result = await renderJob(env, job, options)
    finished.push(job.hash)
    options.onProgress?.(finished.length, jobs.length, result)
    return [job.hash, result] as const
  })
  return new Map(entries)
}

const resultFor = (results: Map<string, RenderResult>) => (item: Planned): RenderResult =>
  'job' in item ? { ...results.get(item.job.hash)!, label: item.request.label } : item.failure

export const renderClips = async (env: RenderEnvironment, requests: ClipRequest[], options: BatchOptions): Promise<RenderResult[]> => {
  await sweepRawDumps(env.renderRoot)
  const planned = await mapLimit(requests, PLAN_CONCURRENCY, plan(env))
  const results = await renderUnique(env, uniqueJobs(planned), options)
  return planned.map(resultFor(results))
}
