export type ClipRequest = {
  replay: string
  startFrame: number
  endFrame: number
  label: string | null
  posterFrame?: number
}

export type FrameRange = {
  startFrame: number
  endFrame: number
  posterFrame: number
  queueStart: number
  queueEnd: number
}

export type PlayerInfo = { port: number; characterId: number | null }

export type ReplayInfo = { lastFrame: number; stage: number | null; characters: PlayerInfo[] }

export type RenderJob = {
  hash: string
  label: string | null
  replayPath: string
  replaySha256: string
  range: FrameRange
  info: ReplayInfo
}

export type MediaFile = {
  kind: 'video' | 'poster'
  file: string
  mime: string
  width: number
  height: number
  fps?: number
  durationMs?: number
  bytes: number
}

export type ClipMeta = {
  hash: string
  label: string | null
  source: {
    path: string
    replaySha256: string
    startFrame: number
    endFrame: number
    eventFrame: number
    stage: number | null
    characters: PlayerInfo[]
  }
  files: MediaFile[]
  poster: string
  profile: string
  overlays: string[]
  loop: boolean
  createdAt: string
  toolVersion: string
}

export type RenderResult = {
  status: 'rendered' | 'cached' | 'pending' | 'failed'
  label: string | null
  replay: string
  hash?: string
  startFrame?: number
  endFrame?: number
  video?: string
  poster?: string
  meta?: string
  videoBytes?: number
  posterBytes?: number
  renderSeconds?: number
  estimatedSeconds?: number
  error?: string
}
