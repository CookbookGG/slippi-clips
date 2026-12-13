import { randomUUID } from 'node:crypto'
import { rename, writeFile } from 'node:fs/promises'

export const atomicWrite = async (path: string, content: string): Promise<void> => {
  const temporary = `${path}.${randomUUID()}.tmp`
  await writeFile(temporary, content)
  await rename(temporary, path)
}
