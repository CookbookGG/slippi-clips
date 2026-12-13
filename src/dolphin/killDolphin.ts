import { powershell, powershellSync, quotePowershell } from '../utils/process/powershell.js'

const stopByExecutable = (windowsExePath: string): string =>
  `Get-CimInstance Win32_Process -Filter "Name='Slippi Dolphin.exe'" | Where-Object { $_.ExecutablePath -eq ${quotePowershell(windowsExePath)} } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }`

export const killDolphin = async (windowsExePath: string): Promise<void> => void (await powershell(stopByExecutable(windowsExePath)))

export const killDolphinOnTermination = (windowsExePath: string): (() => void) => {
  const handler = (): void => {
    powershellSync(stopByExecutable(windowsExePath))
    setImmediate(() => process.exit(130))
  }
  const signals = ['SIGINT', 'SIGTERM', 'SIGHUP'] as const
  signals.forEach((signal) => process.once(signal, handler))
  return () => signals.forEach((signal) => process.off(signal, handler))
}
