import { parseArgs } from 'node:util'
import type { Flags } from '../settings/types.js'

const options = {
  label: { type: 'string' },
  'poster-frame': { type: 'string' },
  jobs: { type: 'string' },
  'keep-raw': { type: 'boolean' },
  'dry-run': { type: 'boolean' },
  replays: { type: 'string', multiple: true },
  'pad-before': { type: 'string' },
  'pad-after': { type: 'string' },
  limit: { type: 'string' },
  db: { type: 'string' },
  json: { type: 'boolean' },
  'dolphin-exe': { type: 'string' },
  'dolphin-user-dir': { type: 'string' },
  iso: { type: 'string' },
  'cache-dir': { type: 'string' },
  ffmpeg: { type: 'string' },
} as const

const toNumber = (value: string | undefined, name: string): number | undefined => {
  if (value === undefined) return undefined
  const parsed = Number(value)
  if (!Number.isInteger(parsed)) throw new Error(`${name} must be a whole number, got ${value}`)
  return parsed
}

export const requiredNumber = (value: string | undefined, name: string): number => {
  const parsed = toNumber(value, name)
  if (parsed === undefined) throw new Error(`missing ${name}`)
  return parsed
}

const joinNegativeValues = (args: string[]): string[] => {
  const firstFlag = args.findIndex((arg) => arg.startsWith('--'))
  const end = firstFlag < 0 ? args.length : firstFlag
  return [...args.slice(end), '--', ...args.slice(0, end)]
}

type Expansion = { expanded: string[]; collecting: boolean }

const expandStep = (flag: string) => ({ expanded, collecting }: Expansion, arg: string): Expansion =>
  arg === flag
    ? { expanded, collecting: true }
    : arg.startsWith('--')
      ? { expanded: [...expanded, arg], collecting: false }
      : collecting
        ? { expanded: [...expanded, flag, arg], collecting }
        : { expanded: [...expanded, arg], collecting }

const expandVariadic = (args: string[], flag: string): string[] => args.reduce(expandStep(flag), { expanded: [], collecting: false }).expanded

export const parseCommandLine = (args: string[]) => {
  const { values, positionals } = parseArgs({ args: joinNegativeValues(expandVariadic(args, '--replays')), options, allowPositionals: true })
  return {
    positionals,
    label: values.label ?? null,
    posterFrame: toNumber(values['poster-frame'], '--poster-frame'),
    jobs: Math.min(4, Math.max(1, toNumber(values.jobs, '--jobs') ?? 2)),
    keepRaw: values['keep-raw'] ?? false,
    dryRun: values['dry-run'] ?? false,
    replays: values.replays,
    padBefore: toNumber(values['pad-before'], '--pad-before'),
    padAfter: toNumber(values['pad-after'], '--pad-after'),
    limit: toNumber(values.limit, '--limit'),
    db: values.db,
    json: values.json ?? false,
    flags: {
      dolphinExe: values['dolphin-exe'],
      dolphinUserDir: values['dolphin-user-dir'],
      isoPath: values.iso,
      cacheDir: values['cache-dir'],
      replays: values.replays,
      ffmpeg: values.ffmpeg,
    } satisfies Flags,
  }
}

export type CommandLine = ReturnType<typeof parseCommandLine>
