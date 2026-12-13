# slippi-clips

Renders Slippi replay moments into muted 960x720 60 fps H.264 MP4s (faststart) with a WebP poster and `meta.json`, using a private copy of the Slippi playback Dolphin. Runs in WSL, drives Windows Dolphin. Nothing is uploaded.

## Setup

Needs Node 20.12+, pnpm, the Slippi Launcher with playback Dolphin installed, and a Melee ISO configured in the Launcher.

```sh
pnpm install
pnpm build
```

ffmpeg comes from the `ffmpeg-static` package.

## CLI

```sh
node dist/cli/main.js clip <replay.slp> <startFrame> <endFrame> [--label text] [--poster-frame n]
node dist/cli/main.js clips <clips.json> [--replays <folders...>] [--limit n]
node dist/cli/main.js queue <queue.json> [--limit n]
node dist/cli/main.js query "<select>" [--replays <folders...>] [--pad-before n] [--pad-after n] [--limit n] [--db file]
```

Common options: `--jobs 1..4` (default 2), `--dry-run`, `--keep-raw`. Paths may be WSL or Windows form. Results are printed as JSON.

`query` runs the `slpq clips` command of the `slippi-query` project next to this one (`SLCLIP_QUERY_DIR` to change, or `SLCLIP_QUERY_CMD` for an installed `slpq`), with the same column rules and padding. `clips` renders a list written by `slpq clips --out`.

Clip lists are version 2: each clip names its replay by `file` base name only. `clips` and `query` find the files by scanning the replay folders given with `--replays <folders...>` (MCP option `replays`) or `SLCLIP_REPLAYS` (folders separated by the OS path delimiter, `:` on Linux), matching names case-insensitively and recursing into subfolders. The name-to-path map lives in memory for one run. If any name is not found, the command fails and lists the missing names. Put `--replays` after the select or file argument.

## MCP server

One tool, `render_clips`, over stdio. It takes exactly one of `clips`, `clipsPath`, `queuePath` or `sql`, plus `replays` (folders for `clipsPath` and `sql`), `padBefore`, `padAfter`, `maxClips` (at most 10) and `dryRun`.

To register it with Claude Code after `pnpm build`:

```sh
claude mcp add --scope user slippi-clips -- node /path/to/slippi-clips/dist/mcp/main.js
```

## Output

`~/.slippi-clips/clips/<hash>/{clip.mp4, poster.webp, meta.json}`, plus one line per render in `clips/manifest.jsonl`. The hash covers the replay contents, frame range, poster frame, profile and Dolphin build, so repeating a request is instant.

## Environment variables

| name | default |
|---|---|
| `SLCLIP_HOME` | `~/.slippi-clips` |
| `SLCLIP_DIR` | `$SLCLIP_HOME/clips` |
| `SLCLIP_RENDER_ROOT` | `%LOCALAPPDATA%\slippi-clips\render` (WSL path form) |
| `SLCLIP_PLAYBACK_DIR` | `%APPDATA%\Slippi Launcher\playback` |
| `SLCLIP_ISO` | `isoPath` from the Launcher settings |
| `SLCLIP_FFMPEG` | bundled `ffmpeg-static` |
| `SLCLIP_REPLAYS` | unset; replay folders to scan, separated by the OS path delimiter |
| `SLCLIP_QUERY_DIR` | `../slippi-query` |
| `SLCLIP_QUERY_CMD` | unset; an installed `slpq` to run instead |
| `SLCLIP_SHOW_WINDOW` | unset; `1` leaves Dolphin on screen |

## How it behaves

- The Launcher folder is only read. Each worker is a clone under the render root with its own settings, re-cloned when the Dolphin exe changes.
- Only processes running from a worker's own exe are stopped, by process ID.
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
