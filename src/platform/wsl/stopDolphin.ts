import { powershell, powershellSync, quotePowershell } from '../../utils/process/powershell.js'
import { toWindowsPath } from './paths.js'

const imageName = (windowsExePath: string): string => windowsExePath.split('\\').pop() ?? windowsExePath

const stopByExecutable = (windowsExePath: string): string =>
  `Get-CimInstance Win32_Process -Filter "Name=${quotePowershell(imageName(windowsExePath))}" | Where-Object { $_.ExecutablePath -eq ${quotePowershell(windowsExePath)} } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }`

export const stopDolphinAt = async (windowsExePath: string): Promise<void> => void (await powershell(stopByExecutable(windowsExePath)))

export const stopDolphinAtSync = (windowsExePath: string): void => powershellSync(stopByExecutable(windowsExePath))

export const stopLeftoverDolphin = async (workerExe: string): Promise<void> => stopDolphinAt(await toWindowsPath(workerExe))
