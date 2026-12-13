import { delimiter, join } from 'node:path'
import { exists } from '../fs/exists.js'

const extensions = (): string[] => (process.platform === 'win32' ? (process.env.PATHEXT ?? '.EXE;.CMD').split(';').map((ext) => ext.toLowerCase()) : [''])

const candidates = (name: string): string[] =>
  (process.env.PATH ?? '').split(delimiter).filter((folder) => folder !== '').flatMap((folder) => extensions().map((ext) => join(folder, `${name}${ext}`)))

const firstExisting = async (paths: string[]): Promise<string | null> => {
  const [head, ...rest] = paths
  if (head === undefined) return null
  return (await exists(head)) ? head : firstExisting(rest)
}

export const findOnPath = (name: string): Promise<string | null> => firstExisting(candidates(name))
