export type RenderProfile = {
  name: string
  width: number
  height: number
  fps: number
  crf: number
  maxRate: string
  bufferSize: string
  posterQuality: number
}

export const web720: RenderProfile = {
  name: 'web720',
  width: 960,
  height: 720,
  fps: 60,
  crf: 23,
  maxRate: '3M',
  bufferSize: '6M',
  posterQuality: 80,
}

export const PIPELINE_VERSION = 1

export const TOOL_VERSION = '0.1.0'
