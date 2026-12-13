# slippi-clips

Renders Slippi replay moments into muted 960x720 60 fps H.264 MP4s (faststart) with a WebP poster and `meta.json`, using a private copy of the Slippi playback Dolphin. Nothing is uploaded.

## Setup

Requirements:

- Node 20.12+ and pnpm.
- Slippi Launcher with playback Dolphin installed (open the Launcher once), and a Melee ISO configured in it.
- ffmpeg on `PATH` (or set `ffmpeg`), built with libx264, libwebp and the mp4, avi and null formats. Nothing is bundled.

| OS | install ffmpeg |
|---|---|
| Windows | `winget install ffmpeg` |
| macOS | `brew install ffmpeg` |
| Linux, WSL | `sudo apt install ffmpeg` |

```sh
pnpm install
pnpm build
node dist/cli/main.js doctor
```

`doctor` checks everything below and prints a fix for each problem.

## Platforms

The platform is detected at startup: WSL when `/proc/version` mentions Microsoft, otherwise the OS.

| platform | status | Dolphin used | notes |
|---|---|---|---|
| WSL | tested | Windows `Slippi Dolphin.exe` from the Launcher, driven through `powershell.exe` and `wslpath` | the original behaviour |
| Windows (native) | untested | `%APPDATA%\Slippi Launcher\playback\Slippi Dolphin.exe`, cloned per worker | same as WSL without path conversion; stops Dolphin with `taskkill /PID` |
| Linux | untested | `Slippi_Playback*.AppImage` in `~/.config/Slippi Launcher/playback`, user folder `~/.config/SlippiPlayback` | runs with `-u <worker>/User`; windows minimized with `xdotool` if installed |
| macOS | untested | `Slippi Dolphin.app` in `~/Library/Application Support/Slippi Launcher/playback`, user folder `~/Library/Application Support/com.project-slippi.dolphin/playback/User` | runs with `-u <worker>/User`; app hidden with `osascript` |

The locations come from the Slippi Launcher source. Only WSL has been run end to end; treat the other three as untested and use the config keys below to correct anything they get wrong. A Dolphin process is only ever stopped by the process ID the tool started (on WSL, by the path of its own private worker exe).

## Configuration

Precedence: command line flag, then environment variable, then config file, then platform default. The config file is JSON, validated on load:

- Linux and WSL: `$XDG_CONFIG_HOME/slippi-clips/config.json` (`~/.config/slippi-clips/config.json`)
- macOS: `~/Library/Application Support/slippi-clips/config.json`
- Windows: `%APPDATA%\slippi-clips\config.json`
- `SLCLIP_CONFIG` points at a different file.

| key | flag | env | default |
|---|---|---|---|
| `dolphinExe` | `--dolphin-exe` | `SLCLIP_DOLPHIN_EXE` (legacy `SLCLIP_PLAYBACK_DIR`) | playback Dolphin of the Launcher |
| `dolphinUserDir` | `--dolphin-user-dir` | `SLCLIP_DOLPHIN_USER_DIR` | the Launcher's playback user folder (informational) |
| `isoPath` | `--iso` | `SLCLIP_ISO` | `isoPath` from the Launcher settings |
| `cacheDir` | `--cache-dir` | `SLCLIP_CACHE_DIR` (legacy `SLCLIP_DIR`) | `~/.slippi-clips/clips` |
| `replays` (array) | `--replays` | `SLCLIP_REPLAYS` | unset |
| `ffmpeg` | `--ffmpeg` | `SLCLIP_FFMPEG` | `ffmpeg` on `PATH` |

```json
{ "isoPath": "/mnt/c/games/melee.iso", "replays": ["/mnt/c/Slippi"] }
```

`slclip config [--json]` prints each resolved value and where it came from (`flag`, `env`, `file` or `default`).

## Render lock

Before any Dolphin render a process takes `<cacheDir>/render.lock` (created exclusively, holding its pid). A second `slclip` or MCP process waits, printing who holds the lock, for up to 30 minutes (`SLCLIP_LOCK_TIMEOUT_SECONDS`). Locks left by dead processes are cleared. The lock is released when the render ends and on SIGINT or SIGTERM. Cached clips never take it.

## Doctor

`slclip doctor [--json] [--replays <folders...>]` and the MCP tool `doctor` check Node, ffmpeg (runs, and has the encoders, muxers and filters used), the platform, the config file, Dolphin, the user folder, the ISO, the cache folder, the render lock and replay folders. Each failure has a fix line; the exit code is 1 on any FAIL.

## CLI

```sh
node dist/cli/main.js clip <replay.slp> <startFrame> <endFrame> [--label text] [--poster-frame n]
node dist/cli/main.js clips <clips.json> [--replays <folders...>] [--limit n]
node dist/cli/main.js queue <queue.json> [--limit n]
node dist/cli/main.js query "<select>" [--replays <folders...>] [--pad-before n] [--pad-after n] [--limit n] [--db file]
```

Other commands: `config`, `doctor`. Common options: `--jobs 1..4` (default 2), `--dry-run`, `--keep-raw`, plus the configuration flags above. On WSL, paths may be WSL or Windows form. Results are printed as JSON.

`query` runs the `slpq clips` command of the `slippi-query` project next to this one (`SLCLIP_QUERY_DIR` to change, or `SLCLIP_QUERY_CMD` for an installed `slpq`), with the same column rules and padding. `clips` renders a list written by `slpq clips --out`.

Clip lists are version 2: each clip names its replay by `file` base name only. `clips` and `query` find the files by scanning the replay folders given with `--replays <folders...>` (MCP option `replays`) or `SLCLIP_REPLAYS` (folders separated by the OS path delimiter, `:` on Linux), matching names case-insensitively and recursing into subfolders. The name-to-path map lives in memory for one run. If any name is not found, the command fails and lists the missing names. Put `--replays` after the select or file argument.

## MCP server

Tools over stdio: `doctor` and `render_clips`. `render_clips` takes exactly one of `clips`, `clipsPath`, `queuePath` or `sql`, plus `replays` (folders for `clipsPath` and `sql`), `padBefore`, `padAfter`, `maxClips` (at most 10) and `dryRun`.

To register it with Claude Code after `pnpm build`:

```sh
claude mcp add --scope user slippi-clips -- node /path/to/slippi-clips/dist/mcp/main.js
```

## Output

`<cacheDir>/<hash>/{clip.mp4, poster.webp, meta.json}`, plus one line per render in `clips/manifest.jsonl`. The hash covers the replay contents, frame range, poster frame, profile and Dolphin build, so repeating a request is instant.

## Other environment variables

| name | default |
|---|---|
| `SLCLIP_HOME` | `~/.slippi-clips` (parent of the default `cacheDir`) |
| `SLCLIP_RENDER_ROOT` | WSL and Windows: `%LOCALAPPDATA%\slippi-clips\render`; Linux: `~/.cache/slippi-clips/render`; macOS: `~/Library/Caches/slippi-clips/render` |
| `SLCLIP_QUERY_DIR` | `../slippi-query` |
| `SLCLIP_QUERY_CMD` | unset; an installed `slpq` to run instead |
| `SLCLIP_SHOW_WINDOW` | unset; `1` leaves Dolphin on screen |

## How it behaves

- The Launcher folder is only read. Each worker is a clone under the render root with its own settings, re-cloned when the Dolphin exe changes.
- Only Dolphin processes this tool started are stopped (on WSL, those running from a worker's own exe).
- Dolphin's window appears for a fraction of a second, takes focus, and is then minimized. It renders fine minimized. It cannot be launched hidden.
- Raw frame dumps are deleted after encoding. Failed or `--keep-raw` dumps move to `<render root>/raw/` and are removed after 24 hours.
- Rendering refuses to start with less than 5 GB free on the render drive. A clip is limited to 3600 frames.

## Frame accuracy and Dolphin notes

- Dolphin's frame dump works in this build (`mpeg4` in AVI). FFV1 also works but is about three times slower.
- Virtual XFB (`UseXFB=True`) is required. Without it about 10% of frames were missing on Final Destination and Yoshi's Story.
- The dump loses 1 to 3 frames at boot, varying by replay, so the cut is anchored on the dump's timestamps at its end.
- A clip has exactly `end - start + 1` frames but can sit one frame early or late (17 ms). Against the in-game timer, 15 of 23 renders were exact, 3 early and 5 late.
- The first 3 frames of a game and the last 2 cannot be captured. Requests there are clamped, and the result reports the actual range.
- Dolphin does not exit when the queue ends, so it is stopped after the last frame.

## Not included

Uploading and post drafts, audio, `web480`, AV1, widescreen and other Gecko overlays, multi-clip-per-process rendering.
