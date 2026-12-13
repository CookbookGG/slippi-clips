import { join } from 'node:path'
import type { LaunchSpec } from '../types.js'

export const playbackArgs = (spec: LaunchSpec): string[] => ['-i', spec.queuePath, '-e', spec.isoPath, '-b', '--cout']

export const privateUserArgs = (spec: LaunchSpec): string[] => ['-u', join(spec.workerDir, 'User')]
