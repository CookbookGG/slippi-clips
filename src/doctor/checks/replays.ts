import { slpFilesIn } from '../../replay/locateReplays.js'
import type { Settings } from '../../settings/types.js'
import { isDirectory } from '../../utils/fs/isDirectory.js'
import type { Check } from '../types.js'
import { fail, pass, warn } from '../utils/check.js'

const AREA = 'replays'

const folderCheck = async (settings: Settings, folder: string): Promise<Check> => {
  const local = await settings.platform.toLocalPath(folder)
  if (!(await isDirectory(local))) return fail(AREA, folder, 'folder does not exist', 'check the path; under WSL use /mnt/c/... paths')
  const files = await slpFilesIn(local)
  return files.length === 0 ? warn(AREA, folder, 'no .slp files found', 'point replays at the folder that holds your .slp files') : pass(AREA, folder, `${files.length} .slp files`)
}

export const replayChecks = (settings: Settings, requested: string[]): Promise<Check[]> => {
  const folders = requested.length > 0 ? requested : (settings.values.replays.value ?? [])
  if (folders.length === 0) return Promise.resolve([warn(AREA, 'replay folders', 'none configured', 'pass --replays <folders...>, set SLCLIP_REPLAYS, or set replays in the config file')])
  return Promise.all(folders.map((folder) => folderCheck(settings, folder)))
}
