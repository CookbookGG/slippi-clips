import { stat } from 'node:fs/promises'

export const fingerprintExe = async (exe: string): Promise<string> => {
  const stats = await stat(exe)
  return `${stats.size}-${Math.trunc(stats.mtimeMs)}`
}
