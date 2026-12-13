import { renderReport } from '../doctor/renderReport.js'
import { runDoctor } from '../doctor/runDoctor.js'
import { loadSettings } from '../settings/loadSettings.js'
import { renderSettings, settingsJson } from '../settings/renderSettings.js'
import type { CommandLine } from './args.js'

const print = (line: CommandLine, json: unknown, text: string): void => console.log(line.json ? JSON.stringify(json, null, 2) : text)

const configCommand = async (line: CommandLine): Promise<void> => {
  const settings = await loadSettings(line.flags)
  print(line, settingsJson(settings), renderSettings(settings))
}

const doctorCommand = async (line: CommandLine): Promise<void> => {
  const report = await runDoctor({ flags: line.flags, replays: line.replays ?? [] })
  print(line, report, renderReport(report))
  process.exitCode = report.ok ? 0 : 1
}

const COMMANDS: Record<string, (line: CommandLine) => Promise<void>> = { config: configCommand, doctor: doctorCommand }

export const infoCommand = (command: string): ((line: CommandLine) => Promise<void>) | undefined => COMMANDS[command]
