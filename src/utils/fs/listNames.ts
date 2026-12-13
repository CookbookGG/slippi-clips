import { readdir } from 'node:fs/promises'

export const listNames = (folder: string): Promise<string[]> => readdir(folder).catch(() => [])
