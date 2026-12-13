import { z } from 'zod'

const path = z.string().min(1)

export const fileConfigSchema = z
  .object({
    dolphinExe: path.optional(),
    dolphinUserDir: path.optional(),
    isoPath: path.optional(),
    cacheDir: path.optional(),
    replays: z.array(path).optional(),
    ffmpeg: path.optional(),
  })
  .strict()

export type FileConfig = z.infer<typeof fileConfigSchema>
