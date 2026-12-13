import type { IniSections } from '../utils/ini/stringifyIni.js'

export const dolphinIni: IniSections = {
  General: { DumpPath: '' },
  Interface: {
    ConfirmStop: false,
    UsePanicHandlers: false,
    OnScreenDisplayMessages: false,
    ShowToolbar: false,
    ShowStatusbar: false,
    ShowSeekbar: false,
    ShowLogWindow: false,
    ShowLogConfigWindow: false,
    PauseOnFocusLost: false,
  },
  Display: {
    Fullscreen: false,
    RenderToMain: false,
    RenderWindowWidth: 640,
    RenderWindowHeight: 528,
    RenderWindowAutoSize: false,
  },
  Core: {
    EmulationSpeed: 0,
    SlippiSaveReplays: false,
    SlippiEnableSpectator: false,
    SlippiJukeboxEnabled: false,
    SlotA: 255,
    SlotB: 255,
    SIDevice0: 0,
    SIDevice1: 0,
    SIDevice2: 0,
    SIDevice3: 0,
  },
  Movie: { DumpFrames: true, DumpFramesSilent: true },
  DSP: { Backend: 'No audio output', Volume: 0, DumpAudio: false },
  Analytics: { Enabled: false, PermissionAsked: true },
  Input: { BackgroundInput: false },
}

export const gfxIni: IniSections = {
  Hardware: { VSync: false },
  Settings: {
    AspectRatio: 0,
    UseFFV1: false,
    DumpFormat: 'avi',
    BitrateKbps: 60000,
    InternalResolutionFrameDumps: true,
    EFBScale: 4,
    UseXFB: true,
    UseRealXFB: false,
    ShowFPS: false,
  },
  Hacks: { EFBToTextureEnable: true, EFBScaledCopy: true, ForceProgressive: true },
}

export const gameIni: IniSections = {
  Gecko_Disabled: ['$Optional: Show Player Names'],
}
