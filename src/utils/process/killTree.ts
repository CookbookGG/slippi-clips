import { execFileSync } from 'node:child_process'

const attempt = (action: () => unknown): void => {
  try {
    action()
  } catch {
    return
  }
}

export const killProcessTree = (pid: number | undefined): void => {
  if (pid === undefined) return
  if (process.platform === 'win32') return attempt(() => execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' }))
  attempt(() => process.kill(-pid, 'SIGKILL'))
}
