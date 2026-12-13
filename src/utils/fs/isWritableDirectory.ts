import { access, constants, mkdir } from 'node:fs/promises'

export const isWritableDirectory = (path: string): Promise<boolean> =>
  mkdir(path, { recursive: true })
    .then(() => access(path, constants.W_OK))
    .then(
      () => true,
      () => false,
    )
