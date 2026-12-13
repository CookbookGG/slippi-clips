import { execFileSync } from 'node:child_process'
import { run } from './run.js'

const POWERSHELL = 'powershell.exe'

const baseArgs = ['-NoProfile', '-NonInteractive']

export const quotePowershell = (value: string): string => `'${value.replaceAll("'", "''")}'`

export const powershell = (command: string): Promise<string> => run(POWERSHELL, [...baseArgs, '-Command', command])

export const powershellSync = (command: string): void => void execFileSync(POWERSHELL, [...baseArgs, '-Command', command])

export const powershellFile = (windowsScriptPath: string, args: string[]): Promise<string> =>
  run(POWERSHELL, [...baseArgs, '-ExecutionPolicy', 'Bypass', '-File', windowsScriptPath, ...args])
