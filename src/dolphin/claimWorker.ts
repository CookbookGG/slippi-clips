import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

export type Worker = { dir: string; release: () => Promise<void> }

const MAX_WORKERS = 8

const isAlive = (pid: number): boolean => {
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}

const tryLock = (lockPath: string): Promise<boolean> =>
  writeFile(lockPath, String(process.pid), { flag: 'wx' }).then(
    () => true,
    () => false,
  )

const removeStaleLock = async (lockPath: string): Promise<void> => {
  const owner = Number(await readFile(lockPath, 'utf8').catch(() => ''))
  if (owner > 0 && !isAlive(owner)) await rm(lockPath, { force: true })
}

export const claimWorker = async (renderRoot: string, index = 0): Promise<Worker> => {
  if (index >= MAX_WORKERS) throw new Error(`all ${MAX_WORKERS} render workers are busy`)
  const locks = join(renderRoot, 'locks')
  const lockPath = join(locks, `worker-${index}.lock`)
  await mkdir(locks, { recursive: true })
  await removeStaleLock(lockPath)
  if (!(await tryLock(lockPath))) return claimWorker(renderRoot, index + 1)
  return { dir: join(renderRoot, `worker-${index}`), release: () => rm(lockPath, { force: true }) }
}
