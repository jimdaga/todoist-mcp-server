# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A Model Context Protocol (MCP) server that integrates Todoist task management with Claude and other AI assistants. The server exposes Todoist data through **Resources** (read-only) and **Tools** (actions), using the MCP TypeScript SDK and STDIO transport.

## Build & Development Commands

```bash
# Install dependencies
npm install

# Build TypeScript to dist/
npm run build

# Watch mode (auto-rebuild on changes)
npm run watch

# Development mode (runs unbuild TS directly with tsx)
npm run dev

# Production mode (run built version)
npm start
```

## Environment Setup

Required environment variable:
- `TODOIST_API_TOKEN` - Get from https://todoist.com/app/settings/integrations/developer
- `LOG_LEVEL` - Optional: DEBUG, INFO, WARN, ERROR (default: INFO)

Copy `.env.example` to `.env` and add your token before running.

## Architecture

### STDIO Transport & Logging

**CRITICAL**: This server uses STDIO transport for MCP communication. All logging MUST go to **stderr**, never stdout, to avoid corrupting the protocol stream.

- ❌ Never use `console.log()` - it writes to stdout
- ✅ Always use `logger.debug()`, `logger.info()`, `logger.warn()`, `logger.error()`
- The logger utility (`src/utils/logger.ts`) automatically writes to stderr

### Code Structure

```
src/
├── index.ts              # MCP server entry point, registers handlers
├── todoist/
│   ├── client.ts         # Todoist API wrapper with fetch + Zod validation
│   ├── types.ts          # TypeScript type definitions
│   └── schemas.ts        # Zod validation schemas
├── mcp/
│   ├── resources.ts      # MCP resource handlers (read-only data)
│   └── tools.ts          # MCP tool handlers (actions)
└── utils/
    ├── logger.ts         # stderr-only logging (CRITICAL for STDIO)
    ├── errors.ts         # Custom error classes
    └── config.ts         # Environment configuration
```

### MCP Request Flow

1. **index.ts**: Sets up MCP server with 4 request handlers:
   - `ListResourcesRequestSchema` → returns `RESOURCES` array
   - `ReadResourceRequestSchema` → calls `readResource()` from `mcp/resources.ts`
   - `ListToolsRequestSchema` → returns `TOOLS` array
   - `CallToolRequestSchema` → calls `executeTool()` from `mcp/tools.ts`

2. **mcp/resources.ts**: Implements read-only data access
   - Resources use custom URI scheme: `todoist://tasks/active`, `todoist://projects`, etc.
   - `readResource()` fetches from Todoist API and returns JSON strings

3. **mcp/tools.ts**: Implements actions (create/update/complete tasks, etc.)
   - `executeTool()` validates args, calls TodoistClient methods, returns JSON results
   - Label handling: Converts label names to IDs by fetching all labels first

4. **todoist/client.ts**: Todoist REST API v2 wrapper
   - All requests use `Authorization: Bearer ${token}` header
   - Zod schemas validate both requests and responses
   - Base URL: `https://api.todoist.com/rest/v2`

### Key Implementation Details

**Label ID Resolution**: Tools accept label names but Todoist API requires IDs. In `create_task` and `update_task` (src/mcp/tools.ts:206-212, 284-292), the code fetches all labels and maps names to IDs.

**Validation**: Zod schemas in `todoist/schemas.ts` validate all API requests/responses. Failed validation throws `TodoistAPIError`.

**Error Handling**: Custom errors in `utils/errors.ts`:
- `TodoistAPIError` - API request failures (includes status code and response data)
- `ValidationError` - Invalid tool arguments or schemas

**TypeScript Configuration**: Strict mode enabled with Node16 modules (ESM). All imports must include `.js` extensions even for `.ts` files due to Node16 module resolution.

## Integration with Claude Code

Add to Claude Code MCP settings (`~/Library/Application Support/Claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "todoist": {
      "command": "node",
      "args": ["/absolute/path/to/todoist-mcp-server/dist/index.js"],
      "env": {
        "TODOIST_API_TOKEN": "your_token_here"
      }
    }
  }
}
```

For development with auto-reload, use `npm run dev`:

```json
{
  "mcpServers": {
    "todoist": {
      "command": "npm",
      "args": ["run", "dev"],
      "cwd": "/absolute/path/to/todoist-mcp-server",
      "env": {
        "TODOIST_API_TOKEN": "your_token_here"
      }
    }
  }
}
```

## Available Resources & Tools

**Resources** (src/mcp/resources.ts):
- `todoist://tasks/active` - All incomplete tasks
- `todoist://tasks/today` - Tasks due today (filtered by date matching)
- `todoist://projects` - All projects
- `todoist://labels` - All labels

**Tools** (src/mcp/tools.ts):
- `create_task` - Accepts content, description, project_id, due_string, priority, labels
- `list_tasks` - Filter by project_id or Todoist filter query (e.g., "today", "p1", "@home")
- `complete_task` - Mark task complete by task_id
- `update_task` - Update task properties
- `get_task` - Get single task details by task_id
- `create_project` - Create new project with name, color, is_favorite
- `add_comment` - Add comment to task

## Development Roadmap

Current status (per README):
- [x] Phase 1: Project setup and infrastructure
- [ ] Phase 2: Todoist API integration
- [ ] Phase 3: MCP Resources implementation
- [ ] Phase 4: MCP Tools implementation
- [ ] Phase 5: Testing & documentation
- [ ] Phase 6: Polish & best practices
