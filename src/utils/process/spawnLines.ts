import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'

export type LineProcess = { pid: number | undefined; exited: Promise<void>; abandon: () => void }

export const spawnLines = (command: string, args: string[], cwd: string, onLine: (line: string) => void, detached = false): LineProcess => {
  const child = spawn(command, args, { cwd, stdio: ['ignore', 'pipe', 'ignore'], detached })
  createInterface({ input: child.stdout }).on('line', onLine)
  const exited = new Promise<void>((resolve, reject) => {
    child.on('error', reject)
    child.on('close', () => resolve())
  })
  return { pid: child.pid, exited, abandon: () => void child.kill('SIGKILL') }
}
