export type ListingKind = 'encoders' | 'decoders' | 'muxers' | 'demuxers' | 'filters'

export type Requirement = { kind: ListingKind; name: string; why: string }

export const REQUIRED_FEATURES: Requirement[] = [
  { kind: 'encoders', name: 'libx264', why: 'H.264 video' },
  { kind: 'encoders', name: 'libwebp', why: 'WebP poster' },
  { kind: 'muxers', name: 'mp4', why: 'MP4 output' },
  { kind: 'muxers', name: 'null', why: 'frame counting' },
  { kind: 'demuxers', name: 'avi', why: 'Dolphin frame dumps' },
  { kind: 'decoders', name: 'mpeg4', why: 'Dolphin frame dumps' },
  ...['fps', 'trim', 'select', 'scale', 'setpts', 'setsar'].map((name) => ({ kind: 'filters' as const, name, why: 'video filters' })),
]
