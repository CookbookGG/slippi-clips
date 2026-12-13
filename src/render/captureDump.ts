import { copyFile, mkdir, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { RenderEnvironment } from '../config.js'
import { runDolphin } from '../dolphin/runDolphin.js'
import type { RenderJob } from '../types.js'

const BOOT_ALLOWANCE_MS = 45000

const SLOWEST_FRAMES_PER_SECOND = 10

export const dumpDirectory = (workerDir: string): string => join(workerDir, 'User', 'Dump')

const reachableReplay = async (env: RenderEnvironment, workerDir: string, job: RenderJob): Promise<string> => {
  if (env.platform.isReplayReachable(job.replayPath)) return job.replayPath
  const copy = join(workerDir, 'replays', `${job.replaySha256}.slp`)
  await mkdir(join(workerDir, 'replays'), { recursive: true })
  await copyFile(job.replayPath, copy)
  return copy
}

const writePlaybackQueue = async (env: RenderEnvironment, workerDir: string, job: RenderJob): Promise<string> => {
  const path = join(workerDir, 'queue.json')
  const entry = {
    path: await env.platform.toDolphinPath(await reachableReplay(env, workerDir, job)),
    startFrame: job.range.queueStart,
    endFrame: job.range.queueEnd,
  }
  await writeFile(path, JSON.stringify({ mode: 'queue', replay: '', isRealTimeMode: false, outputOverlayFiles: false, queue: [entry] }))
  return env.platform.toDolphinPath(path)
}

const findDump = async (workerDir: string): Promise<string> => {
  const frames = join(dumpDirectory(workerDir), 'Frames')
  const dumps = (await readdir(frames).catch(() => [])).filter((name) => name.startsWith('framedump') && name.endsWith('.avi'))
  const [only, ...extra] = dumps
  if (only === undefined || extra.length > 0) throw new Error(`expected one frame dump, found ${dumps.length}`)
  return join(frames, only)
}

export const captureDump = async (env: RenderEnvironment, workerDir: string, job: RenderJob): Promise<string> => {
  const frames = job.range.queueEnd - job.range.queueStart
  const timeoutMs = BOOT_ALLOWANCE_MS + (frames / SLOWEST_FRAMES_PER_SECOND) * 1000
  await runDolphin({
    platform: env.platform,
    spec: {
      exe: env.platform.workerExe(env.dolphinExe, workerDir),
      workerDir,
      queuePath: await writePlaybackQueue(env, workerDir, job),
      isoPath: env.isoPath,
    },
    endFrame: job.range.queueEnd,
    timeoutMs,
    hideSeconds: env.showWindow ? null : timeoutMs / 1000,
  })
  return findDump(workerDir)
}
