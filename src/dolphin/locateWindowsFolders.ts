import { toWslPath } from '../utils/paths/wsl.js'
import { powershell } from '../utils/process/powershell.js'

export type WindowsFolders = { appData: string; localAppData: string }

export const locateWindowsFolders = async (): Promise<WindowsFolders> => {
  const output = await powershell('[Console]::OutputEncoding = [Text.Encoding]::UTF8; $env:APPDATA; $env:LOCALAPPDATA')
  const [appData, localAppData] = output.trim().split(/\r?\n/)
  if (appData === undefined || localAppData === undefined) throw new Error('could not read the Windows application data folders')
  return { appData: await toWslPath(appData), localAppData: await toWslPath(localAppData) }
}
