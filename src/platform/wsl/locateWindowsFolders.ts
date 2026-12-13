import { userError } from '../../utils/errors/userError.js'
import { powershell } from '../../utils/process/powershell.js'
import { toWslPath } from './paths.js'

export type WindowsFolders = { appData: string; localAppData: string }

const readFolders = (): Promise<string> =>
  powershell('[Console]::OutputEncoding = [Text.Encoding]::UTF8; $env:APPDATA; $env:LOCALAPPDATA').catch((error: Error) => {
    throw userError(`cannot run powershell.exe to find the Windows folders: ${error.message}`, 'enable WSL interop, or set SLCLIP_DOLPHIN_EXE, SLCLIP_ISO and SLCLIP_RENDER_ROOT')
  })

export const locateWindowsFolders = async (): Promise<WindowsFolders> => {
  const [appData, localAppData] = (await readFolders()).trim().split(/\r?\n/)
  if (appData === undefined || localAppData === undefined) throw userError('could not read the Windows application data folders', 'check that powershell.exe works from WSL')
  return { appData: await toWslPath(appData), localAppData: await toWslPath(localAppData) }
}
