import { homedir } from 'node:os'
import { join } from 'node:path'

export const underHome = (...segments: string[]): string => join(homedir(), ...segments)
