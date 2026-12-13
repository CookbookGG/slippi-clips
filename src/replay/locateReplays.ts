import { readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { toLocalPath } from '../platform/index.js'
import { userError } from '../utils/errors/userError.js'
import { isDirectory } from '../utils/fs/isDirectory.js'

export type ReplayPaths = Record<string, string>

const nameKey = (name: string): string => name.toLowerCase()

const isSlp = (name: string): boolean => nameKey(name).endsWith('.slp')

export const slpFilesIn = async (folder: string): Promise<string[]> => {
  const entries = await readdir(folder, { withFileTypes: true })
  const nested = await Promise.all(entries.filter((entry) => entry.isDirectory()).map((entry) => slpFilesIn(join(folder, entry.name))))
  return [...entries.filter((entry) => entry.isFile() && isSlp(entry.name)).map((entry) => join(folder, entry.name)), ...nested.flat()]
}

const assertFolder = async (folder: string): Promise<string> => {
  const local = await toLocalPath(folder)
  if (!(await isDirectory(local))) throw userError(`replay folder does not exist: ${folder}`, 'check the --replays path, SLCLIP_REPLAYS or replays in the config file (under WSL use /mnt/c/... paths)')
  return local
}

const pathsByName = async (folders: readonly string[]): Promise<Map<string, string>> => {
  const files = (await Promise.all(folders.map(async (folder) => slpFilesIn(await assertFolder(folder))))).flat()
  return new Map([...files].reverse().map((file) => [nameKey(file.split('/').pop() ?? file), file] as const))
}

const uniqueNames = (names: readonly string[]): string[] => [...new Set(names)]

export const resolveReplayPaths = async (names: readonly string[], folders: readonly string[]): Promise<ReplayPaths> => {
  const wanted = uniqueNames(names)
  if (wanted.length === 0) return {}
  if (folders.length === 0) throw userError('no replay folders are configured', 'pass --replays <folders...> (MCP: replays), set SLCLIP_REPLAYS, or set replays in the config file')
  const known = await pathsByName(folders)
  const missing = wanted.filter((name) => !known.has(nameKey(name)))
  if (missing.length > 0) throw userError(`replay files not found in ${folders.join(', ')}: ${missing.join(', ')}`, 'check the replay folders or index the right files')
  return Object.fromEntries(wanted.map((name) => [name, known.get(nameKey(name))!]))
}
