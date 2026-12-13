import { requestsFromClips } from '../input/clipsFile.js'
import { requestsFromQuery } from '../input/query.js'
import { requestsFromQueue } from '../input/queueFile.js'
import type { ClipRequest } from '../types.js'
import { requiredNumber, type CommandLine } from './args.js'

export const USAGE = `slclip clip <replay.slp> <startFrame> <endFrame> [--label text] [--poster-frame n]
slclip clips <clips.json> [--replays folder...] [--limit n]
slclip queue <queue.json> [--limit n]
slclip query "<select>" [--replays folder...] [--pad-before n] [--pad-after n] [--limit n] [--db file]

slclip config [--json]
slclip doctor [--json] [--replays folder...]

common options: [--jobs 1..4] [--dry-run] [--keep-raw]
settings flags: [--dolphin-exe path] [--dolphin-user-dir path] [--iso path] [--cache-dir path] [--ffmpeg path]`

const required = (value: string | undefined, name: string): string => {
  if (value === undefined) throw new Error(`missing ${name}\n${USAGE}`)
  return value
}

const clipRequest = ({ positionals, label, posterFrame }: CommandLine): ClipRequest => ({
  replay: required(positionals[0], 'replay path'),
  startFrame: requiredNumber(positionals[1], 'startFrame'),
  endFrame: requiredNumber(positionals[2], 'endFrame'),
  label,
  posterFrame,
})

type Loader = (line: CommandLine, replays: string[]) => Promise<ClipRequest[]>

const loaders: Record<string, Loader> = {
  clip: async (line) => [clipRequest(line)],
  clips: async (line, replays) => (await requestsFromClips(required(line.positionals[0], 'clips path'), replays)).slice(0, line.limit),
  queue: async (line) => (await requestsFromQueue(required(line.positionals[0], 'queue path'))).slice(0, line.limit),
  query: async (line, replays) => {
    const { requests, truncated } = await requestsFromQuery({
      sql: required(line.positionals[0], 'select statement'),
      replays,
      padBefore: line.padBefore,
      padAfter: line.padAfter,
      maxClips: line.limit,
      dbPath: line.db,
    })
    if (truncated) console.error('the query returned more rows than the limit; extra rows were skipped')
    return requests
  },
}

export const loadRequests = (command: string, line: CommandLine, replays: string[]): Promise<ClipRequest[]> | null => loaders[command]?.(line, replays) ?? null
