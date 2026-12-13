import type { LockHolder } from './lockFile.js'

export const describeHolder = ({ pid, startedAt, command }: LockHolder): string =>
  `pid ${pid}${startedAt === '' ? '' : `, started ${startedAt}`}${command === '' ? '' : `, ${command}`}`
