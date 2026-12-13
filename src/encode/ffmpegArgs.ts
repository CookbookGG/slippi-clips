import type { RenderProfile } from '../profile.js'
import type { TrimWindow } from '../render/trimWindow.js'

const MIN_KEYFRAME_INTERVAL = 600

const quiet = ['-hide_banner', '-nostdin', '-v', 'error', '-y']

const timeline = (profile: RenderProfile): string => `fps=${profile.fps}`

const scaled = (profile: RenderProfile): string => `scale=${profile.width}:${profile.height}:flags=lanczos`

export const videoArgs = (input: string, output: string, profile: RenderProfile, trim: TrimWindow): string[] => [
  ...quiet,
  '-i', input,
  '-vf', `${timeline(profile)},trim=start_frame=${trim.first}:end_frame=${trim.first + trim.count},setpts=PTS-STARTPTS,${scaled(profile)}:in_color_matrix=bt601:out_color_matrix=bt709,setsar=1`,
  '-c:v', 'libx264',
  '-preset', 'slow',
  '-crf', String(profile.crf),
  '-profile:v', 'high',
  '-level:v', '4.0',
  '-pix_fmt', 'yuv420p',
  '-colorspace', 'bt709',
  '-color_primaries', 'bt709',
  '-color_trc', 'bt709',
  '-r', String(profile.fps),
  '-g', String(Math.max(MIN_KEYFRAME_INTERVAL, trim.count + 1)),
  '-maxrate', profile.maxRate,
  '-bufsize', profile.bufferSize,
  '-movflags', '+faststart',
  '-an',
  output,
]

export const posterArgs = (input: string, output: string, profile: RenderProfile, trim: TrimWindow): string[] => [
  ...quiet,
  '-i', input,
  '-vf', `${timeline(profile)},select=eq(n\\,${trim.poster}),${scaled(profile)},setsar=1`,
  '-frames:v', '1',
  '-c:v', 'libwebp',
  '-quality', String(profile.posterQuality),
  output,
]

export const countFramesArgs = (input: string, profile: RenderProfile): string[] => [
  '-hide_banner', '-nostdin', '-v', 'error', '-nostats',
  '-i', input,
  '-map', '0:v',
  '-vf', timeline(profile),
  '-progress', 'pipe:1',
  '-f', 'null', '-',
]
