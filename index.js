#!/usr/bin/env node
// mcp/index.js — Autonomous Intelligence MCP server (stdio transport)
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { TOOL_DEFS } from './tools.js';

const server = new McpServer({ name: 'autonomous-intelligence', version: '0.1.0' });

for (const t of TOOL_DEFS) {
  server.registerTool(
    t.name,
    { description: t.desc, inputSchema: { args: z.record(z.any()).optional() } },
    async ({ args } = {}) => {
      const out = await t.run(args || {});
      return { content: [{ type: 'text', text: JSON.stringify(out, null, 2) }], isError: out && out.ok === false };
    }
  );
}

const transport = new StdioServerTransport();
await server.connect(transport);
