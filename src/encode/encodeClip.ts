import { join } from 'node:path'
import type { RenderProfile } from '../profile.js'
import type { TrimWindow } from '../render/trimWindow.js'
import { run } from '../utils/process/run.js'
import { posterArgs, videoArgs } from './ffmpegArgs.js'

export const VIDEO_FILE = 'clip.mp4'

export const POSTER_FILE = 'poster.webp'

export const encodeClip = async (ffmpeg: string, dump: string, directory: string, profile: RenderProfile, trim: TrimWindow): Promise<void> => {
  await run(ffmpeg, videoArgs(dump, join(directory, VIDEO_FILE), profile, trim))
  await run(ffmpeg, posterArgs(dump, join(directory, POSTER_FILE), profile, trim))
}
