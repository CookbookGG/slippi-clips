import { mkdir, rename, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { exists } from '../utils/fs/exists.js'
import { sweepOlderThan } from '../utils/fs/sweepOlderThan.js'
import { dumpDirectory } from './captureDump.js'

const RAW_MAX_AGE_MS = 24 * 60 * 60 * 1000

const rawRoot = (renderRoot: string): string => join(renderRoot, 'raw')

export const keepDump = async (renderRoot: string, workerDir: string, hash: string): Promise<string | null> => {
  const source = join(dumpDirectory(workerDir), 'Frames')
  if (!(await exists(source))) return null
  const target = join(rawRoot(renderRoot), hash)
  await rm(target, { recursive: true, force: true })
  await mkdir(rawRoot(renderRoot), { recursive: true })
  await rename(source, target)
  return target
}

export const removeDump = (workerDir: string): Promise<void> => rm(dumpDirectory(workerDir), { recursive: true, force: true })

export const sweepRawDumps = (renderRoot: string): Promise<void> => sweepOlderThan(rawRoot(renderRoot), RAW_MAX_AGE_MS)
