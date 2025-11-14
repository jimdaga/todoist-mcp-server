/**
 * MCP Resource handlers for Todoist
 * Exposes Todoist data as readable resources through MCP
 */

import type { TodoistClient } from '../todoist/client.js';
import type { TodoistTask } from '../todoist/types.js';
import { logger } from '../utils/logger.js';

export interface ResourceDefinition {
  uri: string;
  name: string;
  description: string;
  mimeType: string;
}

/**
 * Available resources
 */
export const RESOURCES: ResourceDefinition[] = [
  {
    uri: 'todoist://tasks/active',
    name: 'Active Tasks',
    description: 'All active (incomplete) tasks in Todoist',
    mimeType: 'application/json',
  },
  {
    uri: 'todoist://tasks/today',
    name: "Today's Tasks",
    description: 'Tasks due today',
    mimeType: 'application/json',
  },
  {
    uri: 'todoist://projects',
    name: 'Projects',
    description: 'All Todoist projects',
    mimeType: 'application/json',
  },
  {
    uri: 'todoist://labels',
    name: 'Labels',
    description: 'All Todoist labels',
    mimeType: 'application/json',
  },
];

/**
 * Check if a task is due today
 */
function isTaskDueToday(task: TodoistTask): boolean {
  if (!task.due?.date) return false;

  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  return task.due.date === today;
}

/**
 * Read a resource by URI
 */
export async function readResource(
  uri: string,
  client: TodoistClient
): Promise<string> {
  logger.debug('Reading resource', { uri });

  switch (uri) {
    case 'todoist://tasks/active': {
      const tasks = await client.getTasks();
      return JSON.stringify(tasks, null, 2);
    }

    case 'todoist://tasks/today': {
      const allTasks = await client.getTasks();
      const todayTasks = allTasks.filter(isTaskDueToday);
      return JSON.stringify(todayTasks, null, 2);
    }

    case 'todoist://projects': {
      const projects = await client.getProjects();
      return JSON.stringify(projects, null, 2);
    }

    case 'todoist://labels': {
      const labels = await client.getLabels();
      return JSON.stringify(labels, null, 2);
    }

    default:
      throw new Error(`Unknown resource URI: ${uri}`);
  }
}

/**
 * Check if a URI is a valid resource
 */
export function isValidResourceUri(uri: string): boolean {
  return RESOURCES.some(resource => resource.uri === uri);
}
