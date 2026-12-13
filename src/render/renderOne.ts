import { join } from 'node:path'
import { clipPaths, META_FILE } from '../cache/clipPaths.js'
import { readCached } from '../cache/readCached.js'
import { withStaging } from '../cache/publishClip.js'
import type { RenderEnvironment } from '../config.js'
import { claimWorker } from '../dolphin/claimWorker.js'
import { withRenderLock } from '../lock/withRenderLock.js'
import { prepareWorker } from '../dolphin/prepareWorker.js'
import { countTimelineFrames } from '../encode/countFrames.js'
import { encodeClip } from '../encode/encodeClip.js'
import { appendManifest } from '../meta/appendManifest.js'
import { toClipMeta } from '../meta/toClipMeta.js'
import { web720 } from '../profile.js'
import type { ClipMeta, RenderJob } from '../types.js'
import { errorMessage } from '../utils/errors/message.js'
import { atomicWrite } from '../utils/fs/atomicWrite.js'
import { freeBytes } from '../utils/fs/freeBytes.js'
import { captureDump } from './captureDump.js'
import { keepDump, removeDump } from './rawStore.js'
import { trimWindow } from './trimWindow.js'

const MIN_FREE_BYTES = 5 * 1024 ** 3

const assertDiskSpace = async (path: string): Promise<void> => {
  if ((await freeBytes(path)) < MIN_FREE_BYTES) throw new Error(`less than 5 GB free at ${path}`)
}

const encodeAndPublish = async (env: RenderEnvironment, job: RenderJob, dump: string): Promise<ClipMeta> => {
  const trim = trimWindow(await countTimelineFrames(env.ffmpeg, dump, web720), job.range)
  return withStaging(clipPaths(env.clipsDir, job.hash), async (staging) => {
    await encodeClip(env.ffmpeg, dump, staging, web720, trim)
    const meta = await toClipMeta(staging, job, web720)
    await atomicWrite(join(staging, META_FILE), JSON.stringify(meta, null, 2))
    return meta
  })
}

const renderOnWorker = async (env: RenderEnvironment, job: RenderJob, workerDir: string, keepRaw: boolean): Promise<ClipMeta> => {
  try {
    await prepareWorker(env, workerDir)
    const dump = await captureDump(env, workerDir, job)
    const meta = await encodeAndPublish(env, job, dump)
    if (keepRaw) await keepDump(env.renderRoot, workerDir, job.hash)
    return meta
  } catch (error) {
    const kept = await keepDump(env.renderRoot, workerDir, job.hash)
    throw new Error(kept === null ? errorMessage(error) : `${errorMessage(error)} (raw dump kept at ${kept})`)
  } finally {
    await removeDump(workerDir)
  }
}

const renderLocked = async (env: RenderEnvironment, job: RenderJob, keepRaw: boolean): Promise<ClipMeta> => {
  const cached = await readCached(clipPaths(env.clipsDir, job.hash))
  if (cached !== null) return cached
  await assertDiskSpace(env.renderRoot)
  const worker = await claimWorker(env.renderRoot)
  try {
    const meta = await renderOnWorker(env, job, worker.dir, keepRaw)
    await appendManifest(env.clipsDir, meta)
    return meta
  } finally {
    await worker.release()
  }
}

export const renderOne = (env: RenderEnvironment, job: RenderJob, keepRaw: boolean): Promise<ClipMeta> =>
  withRenderLock(env.clipsDir, () => renderLocked(env, job, keepRaw))
