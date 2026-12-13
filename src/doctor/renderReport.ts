import type { Check, DoctorReport, Status } from './types.js'

const MARKS: Record<Status, string> = { pass: 'ok  ', warn: 'warn', fail: 'FAIL' }

const lineOf = (check: Check): string[] => [
  `  [${MARKS[check.status]}] ${check.name}: ${check.detail}`,
  ...(check.fix === undefined || check.status === 'pass' ? [] : [`         fix: ${check.fix}`]),
]

const areas = (checks: readonly Check[]): string[] => [...new Set(checks.map((check) => check.area))]

export const renderReport = (report: DoctorReport): string =>
  [
    ...areas(report.checks).flatMap((area) => [area, ...report.checks.filter((check) => check.area === area).flatMap(lineOf)]),
    '',
    `${report.counts.pass} ok, ${report.counts.warn} warnings, ${report.counts.fail} failed`,
  ].join('\n')
