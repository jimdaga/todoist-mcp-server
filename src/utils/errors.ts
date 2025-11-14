/**
 * Custom error classes for the Todoist MCP server
 */

export class TodoistMCPError extends Error {
  constructor(message: string, public readonly code?: string) {
    super(message);
    this.name = 'TodoistMCPError';
  }
}

export class TodoistAPIError extends TodoistMCPError {
  constructor(
    message: string,
    public readonly statusCode?: number,
    public readonly response?: unknown
  ) {
    super(message, 'TODOIST_API_ERROR');
    this.name = 'TodoistAPIError';
  }
}

export class ValidationError extends TodoistMCPError {
  constructor(message: string, public readonly details?: unknown) {
    super(message, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
  }
}

export class ConfigurationError extends TodoistMCPError {
  constructor(message: string) {
    super(message, 'CONFIGURATION_ERROR');
    this.name = 'ConfigurationError';
  }
}
