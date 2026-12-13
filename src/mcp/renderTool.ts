import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { resolveEnvironment } from '../config.js'
import { loadSettings } from '../settings/loadSettings.js'
import { renderClips } from '../render/renderClips.js'
import { errorMessage } from '../utils/errors/message.js'
import { renderClipsInput } from './schema.js'
import { toRequests } from './toRequests.js'

const textResult = (value: unknown, isError = false) => ({
  content: [{ type: 'text' as const, text: JSON.stringify(value, null, 2) }],
  isError,
})

export const registerRenderTool = (server: McpServer): void => {
  server.registerTool(
    'render_clips',
    {
      description:
        'Render Slippi replay moments into muted 960x720 60fps MP4s with a WebP poster and meta.json, stored locally. Takes clips, a playback queue file, or a SELECT. Renders at most 10 clips per call, roughly 15 seconds per 5 second clip; identical clips are served from cache. Nothing is uploaded.',
      inputSchema: renderClipsInput,
    },
    async (args, extra) => {
      try {
        const settings = await loadSettings()
        const { requests, truncated } = await toRequests(args, settings.values.replays.value ?? [])
        const progressToken = extra._meta?.progressToken
        const results = await renderClips(await resolveEnvironment(settings), requests, {
          jobs: 2,
          keepRaw: false,
          dryRun: args.dryRun ?? false,
          onProgress: (progress, total) => {
            if (progressToken === undefined) return
            void extra.sendNotification({ method: 'notifications/progress', params: { progressToken, progress, total } })
          },
        })
        return textResult({ results, truncated }, results.length > 0 && results.every((result) => result.status === 'failed'))
      } catch (error) {
        return textResult({ error: errorMessage(error) }, true)
      }
    },
  )
}
