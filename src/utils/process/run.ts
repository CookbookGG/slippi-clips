import { execFile, type ExecFileOptions } from 'node:child_process'

const MAX_OUTPUT_BYTES = 32 * 1024 * 1024

export const run = (command: string, args: string[], options: ExecFileOptions = {}): Promise<string> =>
  new Promise((resolve, reject) => {
    execFile(command, args, { maxBuffer: MAX_OUTPUT_BYTES, ...options, encoding: 'utf8' }, (error, stdout, stderr) =>
      error === null ? resolve(stdout) : reject(new Error(`${command} failed: ${String(stderr).slice(-2000) || error.message}`)),
    )
  })
