import { resolve } from 'node:path'
import { run } from '../../utils/process/run.js'

const WINDOWS_PATH = /^[a-zA-Z]:[\\/]/

const DRIVE_MOUNT = /^\/mnt\/[a-z]\//

const wslpath = async (flag: '-w' | '-u', path: string): Promise<string> => (await run('wslpath', [flag, path])).trim()

export const isOnWindowsDrive = (path: string): boolean => DRIVE_MOUNT.test(path)

export const toWindowsPath = (path: string): Promise<string> => wslpath('-w', path)

export const toWslPath = async (path: string): Promise<string> => (WINDOWS_PATH.test(path) ? wslpath('-u', path) : resolve(path))
