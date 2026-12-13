import { copyFile, mkdir, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { DOLPHIN_EXE, type RenderEnvironment } from '../config.js'
import { hideWindows } from '../dolphin/hideWindows.js'
import { killDolphin, killDolphinOnTermination } from '../dolphin/killDolphin.js'
import { runDolphin } from '../dolphin/runDolphin.js'
import type { RenderJob } from '../types.js'
import { isOnWindowsDrive, toWindowsPath } from '../utils/paths/wsl.js'

const BOOT_ALLOWANCE_MS = 45000

const SLOWEST_FRAMES_PER_SECOND = 10

export const dumpDirectory = (workerDir: string): string => join(workerDir, 'User', 'Dump')

const reachableReplay = async (workerDir: string, job: RenderJob): Promise<string> => {
  if (isOnWindowsDrive(job.replayPath)) return job.replayPath
  const copy = join(workerDir, 'replays', `${job.replaySha256}.slp`)
  await mkdir(join(workerDir, 'replays'), { recursive: true })
  await copyFile(job.replayPath, copy)
  return copy
}

const writePlaybackQueue = async (workerDir: string, job: RenderJob): Promise<string> => {
  const path = join(workerDir, 'queue.json')
  const entry = {
    path: await toWindowsPath(await reachableReplay(workerDir, job)),
    startFrame: job.range.queueStart,
    endFrame: job.range.queueEnd,
  }
  await writeFile(path, JSON.stringify({ mode: 'queue', replay: '', isRealTimeMode: false, outputOverlayFiles: false, queue: [entry] }))
  return toWindowsPath(path)
}

const findDump = async (workerDir: string): Promise<string> => {
  const frames = join(dumpDirectory(workerDir), 'Frames')
  const dumps = (await readdir(frames).catch(() => [])).filter((name) => name.startsWith('framedump') && name.endsWith('.avi'))
  const [only, ...extra] = dumps
  if (only === undefined || extra.length > 0) throw new Error(`expected one frame dump, found ${dumps.length}`)
  return join(frames, only)
}

export const captureDump = async (env: RenderEnvironment, workerDir: string, job: RenderJob): Promise<string> => {
  const windowsExePath = await toWindowsPath(join(workerDir, DOLPHIN_EXE))
  const frames = job.range.queueEnd - job.range.queueStart
  const timeoutMs = BOOT_ALLOWANCE_MS + (frames / SLOWEST_FRAMES_PER_SECOND) * 1000
  const kill = (): Promise<void> => killDolphin(windowsExePath)
  await kill()
  const windowsQueuePath = await writePlaybackQueue(workerDir, job)
  const unregister = killDolphinOnTermination(windowsExePath)
  if (!env.showWindow) void hideWindows(workerDir, windowsExePath, timeoutMs / 1000).catch((error) => console.error(`could not hide Dolphin: ${error}`))
  try {
    await runDolphin({ workerDir, windowsQueuePath, windowsIsoPath: env.isoPath, endFrame: job.range.queueEnd, timeoutMs, kill })
  } finally {
    unregister()
  }
  return findDump(workerDir)
}
