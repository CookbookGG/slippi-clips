export type CoutEvent = { kind: 'frame'; frame: number } | { kind: 'noGame' }

const CURRENT_FRAME = /^\[CURRENT_FRAME\] (-?\d+)/

export const parseCout = (line: string): CoutEvent | null => {
  const frame = CURRENT_FRAME.exec(line)?.[1]
  if (frame !== undefined) return { kind: 'frame', frame: Number(frame) }
  return line.startsWith('[NO_GAME]') ? { kind: 'noGame' } : null
}
