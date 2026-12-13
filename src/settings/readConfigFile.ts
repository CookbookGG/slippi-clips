import { readFile } from 'node:fs/promises'
import { userError } from '../utils/errors/userError.js'
import { fileConfigSchema, type FileConfig } from './schema.js'

const MISSING = 'ENOENT'

const readRaw = (path: string): Promise<string | null> =>
  readFile(path, 'utf8').catch((error: NodeJS.ErrnoException) => {
    if (error.code === MISSING) return null
    throw userError(`cannot read the config file ${path}: ${error.message}`, 'check its permissions or delete it')
  })

const parseJson = (path: string, text: string): unknown => {
  try {
    return JSON.parse(text)
  } catch (error) {
    throw userError(`the config file ${path} is not valid JSON: ${(error as Error).message}`, 'fix the JSON syntax or delete the file')
  }
}

const validate = (path: string, data: unknown): FileConfig => {
  const parsed = fileConfigSchema.safeParse(data)
  if (parsed.success) return parsed.data
  const issues = parsed.error.issues.map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`).join('; ')
  throw userError(`the config file ${path} is invalid (${issues})`, 'use only the keys dolphinExe, dolphinUserDir, isoPath, cacheDir, replays (array) and ffmpeg, all as strings')
}

export const readConfigFile = async (path: string): Promise<FileConfig> => {
  const text = await readRaw(path)
  return text === null ? {} : validate(path, parseJson(path, text))
}
