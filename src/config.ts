import { createRequire } from 'node:module'
import { mkdir, readFile, stat } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { locateWindowsFolders, type WindowsFolders } from './dolphin/locateWindowsFolders.js'
import { toWindowsPath, toWslPath, isOnWindowsDrive } from './utils/paths/wsl.js'

export type RenderEnvironment = {
  renderRoot: string
  clipsDir: string
  playbackDir: string
  isoPath: string
  ffmpeg: string
  dolphinFingerprint: string
  showWindow: boolean
}

export const DOLPHIN_EXE = 'Slippi Dolphin.exe'

const bundledFfmpeg = (): string => createRequire(import.meta.url)('ffmpeg-static') as string

const readLauncherIsoPath = async (launcherDir: string): Promise<string> => {
  const isoPath = JSON.parse(await readFile(join(launcherDir, 'Settings'), 'utf8'))?.settings?.isoPath
  if (typeof isoPath !== 'string' || isoPath === '') throw new Error('no Melee ISO path in the Slippi Launcher settings; set SLCLIP_ISO')
  return isoPath
}

const resolveIsoPath = async (launcherDir: string): Promise<string> => {
  const configured = process.env.SLCLIP_ISO ?? (await readLauncherIsoPath(launcherDir))
  return toWindowsPath(await toWslPath(configured))
}

const fingerprintExe = async (playbackDir: string): Promise<string> => {
  const stats = await stat(join(playbackDir, DOLPHIN_EXE))
  return `${stats.size}-${Math.trunc(stats.mtimeMs)}`
}

const resolveRenderRoot = async (folders: WindowsFolders): Promise<string> => {
  const renderRoot = process.env.SLCLIP_RENDER_ROOT ?? join(folders.localAppData, 'slippi-clips', 'render')
  if (!isOnWindowsDrive(renderRoot)) throw new Error(`the render root must be on a Windows drive: ${renderRoot}`)
  await mkdir(renderRoot, { recursive: true })
  return renderRoot
}

export const resolveEnvironment = async (): Promise<RenderEnvironment> => {
  const folders = await locateWindowsFolders()
  const launcherDir = join(folders.appData, 'Slippi Launcher')
  const playbackDir = process.env.SLCLIP_PLAYBACK_DIR ?? join(launcherDir, 'playback')
  const home = process.env.SLCLIP_HOME ?? join(homedir(), '.slippi-clips')
  const clipsDir = process.env.SLCLIP_DIR ?? join(home, 'clips')
  await mkdir(clipsDir, { recursive: true })
  return {
    renderRoot: await resolveRenderRoot(folders),
    clipsDir,
    playbackDir,
    isoPath: await resolveIsoPath(launcherDir),
    ffmpeg: process.env.SLCLIP_FFMPEG ?? bundledFfmpeg(),
    dolphinFingerprint: await fingerprintExe(playbackDir),
    showWindow: process.env.SLCLIP_SHOW_WINDOW === '1',
  }
}
