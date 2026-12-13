import { join } from 'node:path'
import { listNames } from '../../utils/fs/listNames.js'

export const findInFolder = async (folder: string, matches: (name: string) => boolean): Promise<string | null> => {
  const found = (await listNames(folder)).find(matches)
  return found === undefined ? null : join(folder, found)
}
