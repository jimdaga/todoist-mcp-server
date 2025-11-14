#!/usr/bin/env node

/**
 * Todoist MCP Server
 * Provides Model Context Protocol interface for Todoist task management
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { loadConfig } from './utils/config.js';
import { logger } from './utils/logger.js';
import { TodoistClient } from './todoist/client.js';
import { RESOURCES, readResource, isValidResourceUri } from './mcp/resources.js';
import { TOOLS, executeTool } from './mcp/tools.js';

/**
 * Main server setup and initialization
 */
async function main() {
  try {
    // Load configuration
    logger.info('Starting Todoist MCP Server...');
    const config = loadConfig();
    logger.debug('Configuration validated', { hasToken: !!config.todoistApiToken });

    // Create Todoist API client
    const todoistClient = new TodoistClient(config.todoistApiToken);
    logger.info('Todoist client initialized');

    // Create MCP server instance
    const server = new Server(
      {
        name: 'todoist-mcp-server',
        version: '0.1.0',
      },
      {
        capabilities: {
          resources: {},
          tools: {},
        },
      }
    );

    // Handler: List available resources
    server.setRequestHandler(ListResourcesRequestSchema, async () => {
      logger.debug('Handling ListResources request');
      return { resources: RESOURCES };
    });

    // Handler: Read resource content
    server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
      const { uri } = request.params;
      logger.debug('Handling ReadResource request', { uri });

      try {
        if (!isValidResourceUri(uri)) {
          throw new Error(`Unknown resource URI: ${uri}`);
        }

        const content = await readResource(uri, todoistClient);

        return {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: content,
            },
          ],
        };
      } catch (error) {
        logger.error('Failed to read resource', { uri, error });
        throw error;
      }
    });

    // Handler: List available tools
    server.setRequestHandler(ListToolsRequestSchema, async () => {
      logger.debug('Handling ListTools request');
      return { tools: TOOLS };
    });

    // Handler: Execute tool
    server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;
      logger.debug('Handling CallTool request', { name, args });

      try {
        const result = await executeTool(name, args || {}, todoistClient);

        return {
          content: [
            {
              type: 'text',
              text: result,
            },
          ],
        };
      } catch (error) {
        logger.error('Tool execution failed', { name, error });
        throw error;
      }
    });

    // Create and connect transport
    const transport = new StdioServerTransport();
    await server.connect(transport);

    logger.info('Todoist MCP Server started successfully');
    logger.info('Server is ready to accept requests via STDIO');
  } catch (error) {
    logger.error('Failed to start server', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  logger.info('Received SIGINT, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  logger.info('Received SIGTERM, shutting down gracefully...');
  process.exit(0);
});

// Start the server
main().catch((error) => {
  logger.error('Unhandled error in main', error);
  process.exit(1);
});
