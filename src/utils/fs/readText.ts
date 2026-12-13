import { readFile } from 'node:fs/promises'
import { userError } from '../errors/userError.js'

export const readText = (path: string, what: string): Promise<string> =>
  readFile(path, 'utf8').catch((error: NodeJS.ErrnoException) => {
    throw userError(
      error.code === 'ENOENT' ? `${what} not found: ${path}` : `cannot read ${what} ${path}: ${error.message}`,
      `check the path to the ${what}`,
    )
  })
