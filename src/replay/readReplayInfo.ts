import { createRequire } from 'node:module'
import type { ReplayInfo } from '../types.js'

type SlippiModule = typeof import('@slippi/slippi-js/node')

const slippi = createRequire(import.meta.url)('@slippi/slippi-js/node') as SlippiModule

type SlippiGame = InstanceType<SlippiModule['SlippiGame']>

const lastFrameOf = (game: SlippiGame): number =>
  game.getMetadata()?.lastFrame ?? Object.keys(game.getFrames()).map(Number).reduce((a, b) => Math.max(a, b), -123)

export const readReplayInfo = (path: string): ReplayInfo => {
  const game = new slippi.SlippiGame(path)
  const settings = game.getSettings()
  if (settings === null || settings === undefined) throw new Error(`not a readable Slippi replay: ${path}`)
  return {
    lastFrame: lastFrameOf(game),
    stage: settings.stageId ?? null,
    characters: settings.players.map((player) => ({ port: player.port, characterId: player.characterId ?? null })),
  }
}
