/**
 * MCP Tool handlers for Todoist
 * Exposes Todoist operations as executable tools through MCP
 */

import type { TodoistClient } from '../todoist/client.js';
import { ValidationError } from '../utils/errors.js';
import { logger } from '../utils/logger.js';

/**
 * Tool definition for MCP
 */
export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: {
    type: string;
    properties: Record<string, unknown>;
    required?: string[];
  };
}

/**
 * Available tools
 */
export const TOOLS: ToolDefinition[] = [
  {
    name: 'create_task',
    description: 'Create a new task in Todoist with optional project, labels, priority, and due date',
    inputSchema: {
      type: 'object',
      properties: {
        content: {
          type: 'string',
          description: 'Task title/content (required)',
        },
        description: {
          type: 'string',
          description: 'Task description with additional details (optional)',
        },
        project_id: {
          type: 'string',
          description: 'Project ID to add the task to (optional)',
        },
        due_string: {
          type: 'string',
          description: 'Due date in natural language, e.g., "tomorrow", "next Monday at 2pm", "every week" (optional)',
        },
        priority: {
          type: 'number',
          description: 'Priority from 1 (normal) to 4 (urgent) (optional, default: 1)',
          minimum: 1,
          maximum: 4,
        },
        labels: {
          type: 'array',
          items: { type: 'string' },
          description: 'Array of label names to add to the task (optional)',
        },
      },
      required: ['content'],
    },
  },
  {
    name: 'list_tasks',
    description: 'List tasks with optional filters (project, label, or custom filter query)',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: {
          type: 'string',
          description: 'Filter by project ID (optional)',
        },
        filter: {
          type: 'string',
          description: 'Todoist filter query, e.g., "today", "p1", "@home", "overdue" (optional)',
        },
      },
    },
  },
  {
    name: 'complete_task',
    description: 'Mark a task as complete',
    inputSchema: {
      type: 'object',
      properties: {
        task_id: {
          type: 'string',
          description: 'ID of the task to complete (required)',
        },
      },
      required: ['task_id'],
    },
  },
  {
    name: 'update_task',
    description: 'Update an existing task (content, description, priority, due date, labels)',
    inputSchema: {
      type: 'object',
      properties: {
        task_id: {
          type: 'string',
          description: 'ID of the task to update (required)',
        },
        content: {
          type: 'string',
          description: 'New task title/content (optional)',
        },
        description: {
          type: 'string',
          description: 'New task description (optional)',
        },
        priority: {
          type: 'number',
          description: 'New priority from 1 (normal) to 4 (urgent) (optional)',
          minimum: 1,
          maximum: 4,
        },
        due_string: {
          type: 'string',
          description: 'New due date in natural language (optional)',
        },
        labels: {
          type: 'array',
          items: { type: 'string' },
          description: 'New array of label names (optional)',
        },
      },
      required: ['task_id'],
    },
  },
  {
    name: 'create_project',
    description: 'Create a new project in Todoist',
    inputSchema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Project name (required)',
        },
        color: {
          type: 'string',
          description: 'Project color (optional)',
        },
        is_favorite: {
          type: 'boolean',
          description: 'Whether to favorite the project (optional)',
        },
      },
      required: ['name'],
    },
  },
  {
    name: 'add_comment',
    description: 'Add a comment to a task',
    inputSchema: {
      type: 'object',
      properties: {
        task_id: {
          type: 'string',
          description: 'ID of the task to comment on (required)',
        },
        content: {
          type: 'string',
          description: 'Comment text (required)',
        },
      },
      required: ['task_id', 'content'],
    },
  },
  {
    name: 'get_task',
    description: 'Get details of a specific task by ID',
    inputSchema: {
      type: 'object',
      properties: {
        task_id: {
          type: 'string',
          description: 'ID of the task to retrieve (required)',
        },
      },
      required: ['task_id'],
    },
  },
];

/**
 * Execute a tool
 */
export async function executeTool(
  name: string,
  args: Record<string, unknown>,
  client: TodoistClient
): Promise<string> {
  logger.debug('Executing tool', { name, args });

  try {
    switch (name) {
      case 'create_task': {
        const { content, description, project_id, due_string, priority, labels } = args;

        // Get label IDs from label names if provided
        let label_ids: string[] | undefined;
        if (labels && Array.isArray(labels)) {
          const allLabels = await client.getLabels();
          label_ids = labels
            .map((labelName) => {
              const label = allLabels.find((l) => l.name === labelName);
              return label?.id;
            })
            .filter((id): id is string => id !== undefined);
        }

        const task = await client.createTask({
          content: String(content),
          description: description ? String(description) : undefined,
          project_id: project_id ? String(project_id) : undefined,
          due_string: due_string ? String(due_string) : undefined,
          priority: priority ? (Number(priority) as 1 | 2 | 3 | 4) : undefined,
          label_ids,
        });

        return JSON.stringify({
          success: true,
          task: {
            id: task.id,
            content: task.content,
            url: task.url,
            project_id: task.project_id,
            priority: task.priority,
            due: task.due,
            labels: task.labels,
          },
        }, null, 2);
      }

      case 'list_tasks': {
        const { project_id, filter } = args;

        const tasks = await client.getTasks({
          project_id: project_id ? String(project_id) : undefined,
          filter: filter ? String(filter) : undefined,
        });

        return JSON.stringify({
          success: true,
          count: tasks.length,
          tasks: tasks.map((t) => ({
            id: t.id,
            content: t.content,
            priority: t.priority,
            due: t.due,
            labels: t.labels,
            project_id: t.project_id,
          })),
        }, null, 2);
      }

      case 'complete_task': {
        const { task_id } = args;

        if (!task_id) {
          throw new ValidationError('task_id is required');
        }

        await client.closeTask(String(task_id));

        return JSON.stringify({
          success: true,
          message: `Task ${task_id} marked as complete`,
        }, null, 2);
      }

      case 'update_task': {
        const { task_id, content, description, priority, due_string, labels } = args;

        if (!task_id) {
          throw new ValidationError('task_id is required');
        }

        // Get label IDs from label names if provided
        let label_ids: string[] | undefined;
        if (labels && Array.isArray(labels)) {
          const allLabels = await client.getLabels();
          label_ids = labels
            .map((labelName) => {
              const label = allLabels.find((l) => l.name === labelName);
              return label?.id;
            })
            .filter((id): id is string => id !== undefined);
        }

        const task = await client.updateTask(String(task_id), {
          content: content ? String(content) : undefined,
          description: description ? String(description) : undefined,
          priority: priority ? (Number(priority) as 1 | 2 | 3 | 4) : undefined,
          due_string: due_string ? String(due_string) : undefined,
          label_ids,
        });

        return JSON.stringify({
          success: true,
          task: {
            id: task.id,
            content: task.content,
            description: task.description,
            priority: task.priority,
            due: task.due,
            labels: task.labels,
          },
        }, null, 2);
      }

      case 'create_project': {
        const { name, color, is_favorite } = args;

        if (!name) {
          throw new ValidationError('name is required');
        }

        const project = await client.createProject({
          name: String(name),
          color: color ? String(color) : undefined,
          is_favorite: is_favorite ? Boolean(is_favorite) : undefined,
        });

        return JSON.stringify({
          success: true,
          project: {
            id: project.id,
            name: project.name,
            color: project.color,
            url: project.url,
          },
        }, null, 2);
      }

      case 'add_comment': {
        const { task_id, content } = args;

        if (!task_id || !content) {
          throw new ValidationError('task_id and content are required');
        }

        const comment = await client.createComment(String(task_id), String(content));

        return JSON.stringify({
          success: true,
          comment: {
            id: comment.id,
            content: comment.content,
            posted_at: comment.posted_at,
          },
        }, null, 2);
      }

      case 'get_task': {
        const { task_id } = args;

        if (!task_id) {
          throw new ValidationError('task_id is required');
        }

        const task = await client.getTask(String(task_id));

        return JSON.stringify({
          success: true,
          task,
        }, null, 2);
      }

      default:
        throw new ValidationError(`Unknown tool: ${name}`);
    }
  } catch (error) {
    logger.error('Tool execution failed', { name, error });

    return JSON.stringify({
      success: false,
      error: error instanceof Error ? error.message : String(error),
    }, null, 2);
  }
}
