import { statfs } from 'node:fs/promises'

export const freeBytes = async (path: string): Promise<number> => {
  const stats = await statfs(path)
  return stats.bavail * stats.bsize
}
