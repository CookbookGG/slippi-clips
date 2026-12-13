import { run } from '../utils/process/run.js'
import { REQUIRED_FEATURES, type ListingKind, type Requirement } from './requirements.js'

export type FfmpegProbe = { ok: true; version: string; missing: Requirement[] } | { ok: false; problem: string }

const LISTING_FLAG: Record<ListingKind, string> = { encoders: '-encoders', decoders: '-decoders', muxers: '-muxers', demuxers: '-demuxers', filters: '-filters' }

const listing = async (ffmpeg: string, kind: ListingKind): Promise<string[]> =>
  (await run(ffmpeg, ['-hide_banner', LISTING_FLAG[kind]])).split('\n').flatMap((line) => line.trim().split(/\s+/).slice(1, 2))

const missingFeatures = async (ffmpeg: string): Promise<Requirement[]> => {
  const kinds = [...new Set(REQUIRED_FEATURES.map((feature) => feature.kind))]
  const listings = Object.fromEntries(await Promise.all(kinds.map(async (kind) => [kind, await listing(ffmpeg, kind)] as const)))
  return REQUIRED_FEATURES.filter((feature) => !listings[feature.kind]!.includes(feature.name))
}

export const probeFfmpeg = async (ffmpeg: string): Promise<FfmpegProbe> => {
  const version = await run(ffmpeg, ['-hide_banner', '-version']).then(
    (text) => text.split('\n')[0] ?? '',
    () => null,
  )
  if (version === null) return { ok: false, problem: `ffmpeg does not run: ${ffmpeg}` }
  return { ok: true, version, missing: await missingFeatures(ffmpeg) }
}
