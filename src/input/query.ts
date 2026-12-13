import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { ClipRequest } from '../types.js'
import { run } from '../utils/process/run.js'
import { parseClipList, resolveClipList } from './clipsFile.js'

export type QueryOptions = {
  sql: string
  replays?: string[]
  padBefore?: number
  padAfter?: number
  maxClips?: number
  dbPath?: string
}

export type QueryRequests = { requests: ClipRequest[]; truncated: boolean }

const DEFAULT_PAD_BEFORE = 90

const defaultQueryDir = fileURLToPath(new URL('../../../slippi-query', import.meta.url))

type Invocation = { command: string; prefix: string[] }

const queryInvocation = (): Invocation =>
  process.env.SLCLIP_QUERY_CMD === undefined
    ? { command: process.execPath, prefix: [join(process.env.SLCLIP_QUERY_DIR ?? defaultQueryDir, 'dist', 'cli', 'main.js')] }
    : { command: process.env.SLCLIP_QUERY_CMD, prefix: [] }

const optionArgs = (options: QueryOptions, outPath: string): string[] => [
  ...(options.dbPath === undefined ? [] : ['--db', options.dbPath]),
  'clips',
  options.sql,
  '--pad-before',
  String(options.padBefore ?? DEFAULT_PAD_BEFORE),
  ...(options.padAfter === undefined ? [] : ['--pad-after', String(options.padAfter)]),
  ...(options.maxClips === undefined ? [] : ['--limit', String(options.maxClips)]),
  '--out',
  outPath,
]

export const requestsFromQuery = async (options: QueryOptions): Promise<QueryRequests> => {
  const folder = await mkdtemp(join(tmpdir(), 'slclip-query-'))
  const outPath = join(folder, 'clips.json')
  const { command, prefix } = queryInvocation()
  try {
    await run(command, [...prefix, ...optionArgs(options, outPath)])
    const list = parseClipList(await readFile(outPath, 'utf8'))
    return { requests: await resolveClipList(list, options.replays, options.padBefore ?? DEFAULT_PAD_BEFORE), truncated: list.truncated ?? false }
  } finally {
    await rm(folder, { recursive: true, force: true })
  }
}
