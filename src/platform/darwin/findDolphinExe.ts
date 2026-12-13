import { join } from 'node:path'
import { exists } from '../../utils/fs/exists.js'
import { findInFolder } from '../shared/findInstall.js'

const BINARY_NAMES = ['Slippi Dolphin', 'Slippi_Dolphin']

const firstExisting = async (candidates: string[]): Promise<string | null> => {
  const [head, ...rest] = candidates
  if (head === undefined) return null
  return (await exists(head)) ? head : firstExisting(rest)
}

export const findDarwinDolphinExe = async (playbackDir: string): Promise<string | null> => {
  const bundle = await findInFolder(playbackDir, (name) => name.endsWith('Dolphin.app'))
  return bundle === null ? null : firstExisting(BINARY_NAMES.map((name) => join(bundle, 'Contents', 'MacOS', name)))
}
