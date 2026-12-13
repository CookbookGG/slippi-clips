#!/usr/bin/env node
import { resolveEnvironment } from '../config.js'
import { renderClips } from '../render/renderClips.js'
import { loadSettings } from '../settings/loadSettings.js'
import type { RenderResult } from '../types.js'
import { errorMessage } from '../utils/errors/message.js'
import { parseCommandLine } from './args.js'
import { infoCommand } from './commands.js'
import { loadRequests, USAGE } from './requests.js'

const reportProgress = (done: number, total: number, result: RenderResult): void =>
  console.error(`[${done}/${total}] ${result.status} ${result.hash ?? ''} ${result.renderSeconds ?? ''}`)

const renderCommand = async (command: string, line: ReturnType<typeof parseCommandLine>): Promise<void> => {
  const settings = await loadSettings(line.flags)
  const requests = await loadRequests(command, line, settings.values.replays.value ?? [])
  if (requests === null) return console.log(USAGE)
  const results = await renderClips(await resolveEnvironment(settings), requests, {
    jobs: line.jobs,
    keepRaw: line.keepRaw,
    dryRun: line.dryRun,
    onProgress: reportProgress,
  })
  console.log(JSON.stringify(results, null, 2))
  if (results.some((result) => result.status === 'failed')) process.exitCode = 1
}

const main = async ([command = '', ...args]: string[]): Promise<void> => {
  const line = parseCommandLine(args)
  const info = infoCommand(command)
  return info === undefined ? renderCommand(command, line) : info(line)
}

await main(process.argv.slice(2)).catch((error) => {
  console.error(`error: ${errorMessage(error)}`)
  process.exitCode = 1
})
