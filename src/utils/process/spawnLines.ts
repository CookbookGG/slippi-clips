import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'

export type LineProcess = { exited: Promise<void>; abandon: () => void }

export const spawnLines = (command: string, args: string[], cwd: string, onLine: (line: string) => void): LineProcess => {
  const child = spawn(command, args, { cwd, stdio: ['ignore', 'pipe', 'ignore'] })
  createInterface({ input: child.stdout }).on('line', onLine)
  const exited = new Promise<void>((resolve, reject) => {
    child.on('error', reject)
    child.on('close', () => resolve())
  })
  return { exited, abandon: () => void child.kill('SIGKILL') }
}
