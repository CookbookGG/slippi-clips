import type { Flags } from '../settings/types.js'

export type Status = 'pass' | 'warn' | 'fail'

export type Check = { area: string; name: string; status: Status; detail: string; fix?: string }

export type DoctorInput = { flags: Flags; replays: string[] }

export type DoctorReport = { ok: boolean; counts: Record<Status, number>; checks: Check[] }
