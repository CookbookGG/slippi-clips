import { readdir, rm, stat } from 'node:fs/promises'
import { join } from 'node:path'

const isOlderThan = async (path: string, maxAgeMs: number): Promise<boolean> =>
  stat(path).then(
    (stats) => Date.now() - stats.mtimeMs > maxAgeMs,
    () => false,
  )

export const sweepOlderThan = async (directory: string, maxAgeMs: number): Promise<void> => {
  const names = await readdir(directory).catch(() => [])
  await Promise.all(
    names.map(async (name) => {
      const path = join(directory, name)
      if (await isOlderThan(path, maxAgeMs)) await rm(path, { recursive: true, force: true })
    }),
  )
}
