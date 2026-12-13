import { join } from 'node:path'
import { POSTER_FILE, VIDEO_FILE } from '../encode/encodeClip.js'

export type ClipPaths = { directory: string; video: string; poster: string; meta: string }

export const META_FILE = 'meta.json'

export const clipPaths = (clipsDir: string, hash: string): ClipPaths => {
  const directory = join(clipsDir, hash)
  return { directory, video: join(directory, VIDEO_FILE), poster: join(directory, POSTER_FILE), meta: join(directory, META_FILE) }
}
