import { join } from 'node:path'
import type { PlatformId } from '../platform/types.js'

const FOLDER = 'slippi-clips'

const FILE = 'config.json'

type Env = Record<string, string | undefined>

export const configFilePath = (platform: PlatformId, env: Env, home: string): string => {
  if (platform === 'darwin') return join(home, 'Library', 'Application Support', FOLDER, FILE)
  if (platform === 'win32') return join(env.APPDATA ?? join(home, 'AppData', 'Roaming'), FOLDER, FILE)
  return join(env.XDG_CONFIG_HOME ?? join(home, '.config'), FOLDER, FILE)
}
