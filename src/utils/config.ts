/**
 * Environment configuration management
 * Loads and validates environment variables
 */

import { config } from 'dotenv';
import { ConfigurationError } from './errors.js';
import { logger } from './logger.js';

// Load .env file if it exists
config();

export interface Config {
  todoistApiToken: string;
  logLevel: string;
}

/**
 * Load and validate configuration from environment variables
 */
export function loadConfig(): Config {
  const todoistApiToken = process.env.TODOIST_API_TOKEN;

  if (!todoistApiToken) {
    logger.error('TODOIST_API_TOKEN environment variable is not set');
    throw new ConfigurationError(
      'TODOIST_API_TOKEN environment variable is required. ' +
      'Please set it in your .env file or environment.'
    );
  }

  const logLevel = process.env.LOG_LEVEL || 'INFO';

  logger.info('Configuration loaded successfully');

  return {
    todoistApiToken,
    logLevel,
  };
}
