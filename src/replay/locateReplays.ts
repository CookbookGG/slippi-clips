import { readdir } from 'node:fs/promises'
import { delimiter, join } from 'node:path'
import { toWslPath } from '../utils/paths/wsl.js'

export type ReplayPaths = Record<string, string>

const nameKey = (name: string): string => name.toLowerCase()

const isSlp = (name: string): boolean => nameKey(name).endsWith('.slp')

export const replayFolders = (explicit: readonly string[] | undefined): string[] =>
  explicit !== undefined && explicit.length > 0 ? [...explicit] : (process.env.SLCLIP_REPLAYS ?? '').split(delimiter).filter((folder) => folder !== '')

const slpFilesIn = async (folder: string): Promise<string[]> => {
  const entries = await readdir(folder, { withFileTypes: true })
  const nested = await Promise.all(entries.filter((entry) => entry.isDirectory()).map((entry) => slpFilesIn(join(folder, entry.name))))
  return [...entries.filter((entry) => entry.isFile() && isSlp(entry.name)).map((entry) => join(folder, entry.name)), ...nested.flat()]
}

const pathsByName = async (folders: readonly string[]): Promise<Map<string, string>> => {
  const files = (await Promise.all(folders.map(async (folder) => slpFilesIn(await toWslPath(folder))))).flat()
  return new Map([...files].reverse().map((file) => [nameKey(file.split('/').pop() ?? file), file] as const))
}

const uniqueNames = (names: readonly string[]): string[] => [...new Set(names)]

export const resolveReplayPaths = async (names: readonly string[], explicitFolders: readonly string[] | undefined): Promise<ReplayPaths> => {
  const wanted = uniqueNames(names)
  if (wanted.length === 0) return {}
  const folders = replayFolders(explicitFolders)
  if (folders.length === 0) throw new Error('no replay folders: pass --replays <folders...> (MCP: replays) or set SLCLIP_REPLAYS')
  const known = await pathsByName(folders)
  const missing = wanted.filter((name) => !known.has(nameKey(name)))
  if (missing.length > 0) throw new Error(`replay files not found in ${folders.join(', ')}: ${missing.join(', ')}`)
  return Object.fromEntries(wanted.map((name) => [name, known.get(nameKey(name))!]))
}
