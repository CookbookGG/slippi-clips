import { deferred } from '../utils/async/deferred.js'
import { parseCout } from './parseCout.js'

export type PlaybackWatch = { reachedEnd: Promise<void>; onLine: (line: string) => void; lastFrame: () => number | undefined }

export const watchPlayback = (endFrame: number): PlaybackWatch => {
  const end = deferred()
  const seen: number[] = []
  const onLine = (line: string): void => {
    const event = parseCout(line)
    if (event?.kind === 'frame') seen[0] = event.frame
    const queueDone = event?.kind === 'noGame' && seen.length > 0
    if (queueDone || (event?.kind === 'frame' && event.frame >= endFrame)) end.resolve()
  }
  return { reachedEnd: end.promise, onLine, lastFrame: () => seen[0] }
}
