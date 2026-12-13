import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'
import { runDoctor } from '../doctor/runDoctor.js'
import { errorMessage } from '../utils/errors/message.js'

export const registerDoctorTool = (server: McpServer): void => {
  server.registerTool(
    'doctor',
    {
      description:
        'Check the slippi-clips setup: Node, ffmpeg, platform, Slippi playback Dolphin, Melee ISO, cache folder, render lock and replay folders. Call it when rendering fails, then tell the user the fix it reports.',
      inputSchema: { replays: z.array(z.string()).optional().describe('Replay folders to check; defaults to the configured replays') },
    },
    async (args) => {
      try {
        const report = await runDoctor({ flags: {}, replays: args.replays ?? [] })
        return { content: [{ type: 'text' as const, text: JSON.stringify(report, null, 2) }], isError: !report.ok }
      } catch (error) {
        return { content: [{ type: 'text' as const, text: JSON.stringify({ error: errorMessage(error) }, null, 2) }], isError: true }
      }
    },
  )
}
