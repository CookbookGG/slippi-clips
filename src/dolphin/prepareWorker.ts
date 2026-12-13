import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { DOLPHIN_EXE, type RenderEnvironment } from '../config.js'
import { stringifyIni } from '../utils/ini/stringifyIni.js'
import { dolphinIni, gameIni, gfxIni } from './dolphinConfig.js'

const FINGERPRINT_FILE = 'fingerprint'

const isCloned = (name: string): boolean =>
  name === DOLPHIN_EXE || name.toLowerCase().endsWith('.dll') || ['portable.txt', 'Sys', 'Languages'].includes(name)

const cloneInstall = async (env: RenderEnvironment, workerDir: string): Promise<void> => {
  const current = await readFile(join(workerDir, FINGERPRINT_FILE), 'utf8').catch(() => '')
  if (current === env.dolphinFingerprint) return
  await rm(workerDir, { recursive: true, force: true })
  await mkdir(workerDir, { recursive: true })
  const names = (await readdir(env.playbackDir)).filter(isCloned)
  await Promise.all(names.map((name) => cp(join(env.playbackDir, name), join(workerDir, name), { recursive: true })))
  await writeFile(join(workerDir, FINGERPRINT_FILE), env.dolphinFingerprint)
}

const writeSettings = async (workerDir: string): Promise<void> => {
  const user = join(workerDir, 'User')
  await rm(user, { recursive: true, force: true })
  await mkdir(join(user, 'Config'), { recursive: true })
  await mkdir(join(user, 'GameSettings'), { recursive: true })
  await writeFile(join(user, 'Config', 'Dolphin.ini'), stringifyIni(dolphinIni))
  await writeFile(join(user, 'Config', 'GFX.ini'), stringifyIni(gfxIni))
  await writeFile(join(user, 'GameSettings', 'GALE01.ini'), stringifyIni(gameIni))
}

export const prepareWorker = async (env: RenderEnvironment, workerDir: string): Promise<void> => {
  await cloneInstall(env, workerDir)
  await writeSettings(workerDir)
}
