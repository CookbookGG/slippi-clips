export type PlatformId = 'wsl' | 'win32' | 'linux' | 'darwin'

export type InstallLocation = { launcherDir: string; exe: string | null; userDir: string }

export type LaunchSpec = { exe: string; workerDir: string; queuePath: string; isoPath: string; onLine: (line: string) => void }

export type DolphinProcess = {
  pid: number | undefined
  exited: Promise<void>
  stop: () => Promise<void>
  stopSync: () => void
  abandon: () => void
}

export type Platform = {
  id: PlatformId
  label: string
  tested: boolean
  clonesInstall: boolean
  locateInstall: () => Promise<InstallLocation>
  defaultRenderRoot: () => Promise<string>
  assertRenderRoot: (path: string) => void
  workerExe: (exe: string, workerDir: string) => string
  toLocalPath: (path: string) => Promise<string>
  toDolphinPath: (path: string) => Promise<string>
  isReplayReachable: (localPath: string) => boolean
  stopLeftovers: (workerExe: string) => Promise<void>
  launch: (spec: LaunchSpec) => Promise<DolphinProcess>
  hideWindows: (spec: LaunchSpec, process: DolphinProcess, seconds: number) => Promise<void>
}
