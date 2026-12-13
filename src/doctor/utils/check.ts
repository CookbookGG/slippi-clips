import type { Check, Status } from '../types.js'

const make =
  (status: Status) =>
  (area: string, name: string, detail: string, fix?: string): Check => ({ area, name, status, detail, ...(fix === undefined ? {} : { fix }) })

export const pass = make('pass')

export const warn = make('warn')

export const fail = make('fail')
