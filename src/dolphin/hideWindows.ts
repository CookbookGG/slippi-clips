import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { toWindowsPath } from '../utils/paths/wsl.js'
import { powershellFile } from '../utils/process/powershell.js'
import { hideWindowsScript } from './hideWindowsScript.js'

export const hideWindows = async (workerDir: string, windowsExePath: string, seconds: number): Promise<void> => {
  const scriptPath = join(workerDir, 'hide-windows.ps1')
  await writeFile(scriptPath, hideWindowsScript)
  await powershellFile(await toWindowsPath(scriptPath), ['-Exe', windowsExePath, '-Seconds', String(Math.ceil(seconds))])
}
