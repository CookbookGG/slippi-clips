import { randomUUID } from 'node:crypto'
import { mkdir, rename, rm } from 'node:fs/promises'
import type { ClipPaths } from './clipPaths.js'

export const withStaging = async <T>(paths: ClipPaths, produce: (staging: string) => Promise<T>): Promise<T> => {
  const staging = `${paths.directory}.${randomUUID()}.tmp`
  await rm(staging, { recursive: true, force: true })
  await mkdir(staging, { recursive: true })
  try {
    const produced = await produce(staging)
    await rm(paths.directory, { recursive: true, force: true })
    await rename(staging, paths.directory)
    return produced
  } finally {
    await rm(staging, { recursive: true, force: true })
  }
}
