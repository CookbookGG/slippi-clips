import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { powershellFile } from '../../utils/process/powershell.js'
import { hideWindowsScript } from './hideScript.js'

export const hideWithPowershell = async (
  workerDir: string,
  windowsExePath: string,
  seconds: number,
  toWindowsPath: (path: string) => Promise<string>,
): Promise<void> => {
  const scriptPath = join(workerDir, 'hide-windows.ps1')
  await writeFile(scriptPath, hideWindowsScript)
  await powershellFile(await toWindowsPath(scriptPath), ['-Exe', windowsExePath, '-Seconds', String(Math.ceil(seconds))])
}
