#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { TOOL_VERSION } from '../profile.js'
import { registerDoctorTool } from './doctorTool.js'
import { registerRenderTool } from './renderTool.js'

const server = new McpServer({ name: 'slippi-clips', version: TOOL_VERSION })

registerRenderTool(server)
registerDoctorTool(server)

await server.connect(new StdioServerTransport())
