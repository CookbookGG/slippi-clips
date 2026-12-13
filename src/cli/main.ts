#!/usr/bin/env node
import { resolveEnvironment } from '../config.js'
import { renderClips } from '../render/renderClips.js'
import type { RenderResult } from '../types.js'
import { errorMessage } from '../utils/errors/message.js'
import { parseCommandLine } from './args.js'
import { loadRequests, USAGE } from './requests.js'

const reportProgress = (done: number, total: number, result: RenderResult): void =>
  console.error(`[${done}/${total}] ${result.status} ${result.hash ?? ''} ${result.renderSeconds ?? ''}`)

const main = async ([command = '', ...args]: string[]): Promise<void> => {
  const line = parseCommandLine(args)
  const requests = await loadRequests(command, line)
  if (requests === null) return console.log(USAGE)
  const results = await renderClips(await resolveEnvironment(), requests, {
    jobs: line.jobs,
    keepRaw: line.keepRaw,
    dryRun: line.dryRun,
    onProgress: reportProgress,
  })
  console.log(JSON.stringify(results, null, 2))
  if (results.some((result) => result.status === 'failed')) process.exitCode = 1
}

await main(process.argv.slice(2)).catch((error) => {
  console.error(errorMessage(error))
  process.exitCode = 1
})
