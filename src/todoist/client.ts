/**
 * Todoist REST API v2 Client
 * Provides type-safe wrapper around Todoist API with validation
 */

import { z } from 'zod';
import { TodoistAPIError } from '../utils/errors.js';
import { logger } from '../utils/logger.js';
import type {
  TodoistTask,
  TodoistProject,
  TodoistLabel,
  TodoistComment,
  CreateTaskRequest,
  UpdateTaskRequest,
  CreateProjectRequest,
  ListTasksParams,
} from './types.js';
import {
  TodoistTaskSchema,
  TodoistTaskArraySchema,
  TodoistProjectSchema,
  TodoistProjectArraySchema,
  TodoistLabelArraySchema,
  TodoistCommentSchema,
  TodoistCommentArraySchema,
  CreateTaskRequestSchema,
  UpdateTaskRequestSchema,
  CreateProjectRequestSchema,
} from './schemas.js';

const TODOIST_API_BASE = 'https://api.todoist.com/rest/v2';

export class TodoistClient {
  private apiToken: string;
  private baseUrl: string;

  constructor(apiToken: string, baseUrl: string = TODOIST_API_BASE) {
    this.apiToken = apiToken;
    this.baseUrl = baseUrl;
  }

  /**
   * Make an authenticated request to the Todoist API
   */
  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    schema?: z.ZodSchema<T>
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    logger.debug('Making API request', {
      method: options.method || 'GET',
      endpoint
    });

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Authorization': `Bearer ${this.apiToken}`,
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      // Handle non-2xx responses
      if (!response.ok) {
        const errorText = await response.text();
        let errorData: unknown;

        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = errorText;
        }

        logger.error('API request failed', {
          status: response.status,
          statusText: response.statusText,
          error: errorData,
        });

        throw new TodoistAPIError(
          `Todoist API error: ${response.statusText}`,
          response.status,
          errorData
        );
      }

      // Parse response body
      const responseText = await response.text();

      // Handle empty responses (e.g., DELETE requests)
      if (!responseText) {
        return undefined as T;
      }

      const data = JSON.parse(responseText);

      // Validate response with schema if provided
      if (schema) {
        try {
          return schema.parse(data);
        } catch (error) {
          logger.error('Response validation failed', { error, data });
          throw new TodoistAPIError(
            'Invalid response from Todoist API',
            response.status,
            error
          );
        }
      }

      return data as T;
    } catch (error) {
      if (error instanceof TodoistAPIError) {
        throw error;
      }

      // Network or other errors
      logger.error('Request failed', { error, endpoint });
      throw new TodoistAPIError(
        `Failed to communicate with Todoist API: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  // ========================================
  // TASK OPERATIONS
  // ========================================

  /**
   * Get all active tasks
   */
  async getTasks(params?: ListTasksParams): Promise<TodoistTask[]> {
    const queryParams = new URLSearchParams();

    if (params?.project_id) queryParams.set('project_id', params.project_id);
    if (params?.section_id) queryParams.set('section_id', params.section_id);
    if (params?.label_id) queryParams.set('label_id', params.label_id);
    if (params?.filter) queryParams.set('filter', params.filter);
    if (params?.lang) queryParams.set('lang', params.lang);
    if (params?.ids) queryParams.set('ids', params.ids.join(','));

    const query = queryParams.toString();
    const endpoint = `/tasks${query ? `?${query}` : ''}`;

    return this.request(endpoint, {}, TodoistTaskArraySchema);
  }

  /**
   * Get a specific task by ID
   */
  async getTask(taskId: string): Promise<TodoistTask> {
    return this.request(`/tasks/${taskId}`, {}, TodoistTaskSchema);
  }

  /**
   * Create a new task
   */
  async createTask(data: CreateTaskRequest): Promise<TodoistTask> {
    // Validate request data
    const validated = CreateTaskRequestSchema.parse(data);

    return this.request(
      '/tasks',
      {
        method: 'POST',
        body: JSON.stringify(validated),
      },
      TodoistTaskSchema
    );
  }

  /**
   * Update an existing task
   */
  async updateTask(taskId: string, data: UpdateTaskRequest): Promise<TodoistTask> {
    // Validate request data
    const validated = UpdateTaskRequestSchema.parse(data);

    return this.request(
      `/tasks/${taskId}`,
      {
        method: 'POST',
        body: JSON.stringify(validated),
      },
      TodoistTaskSchema
    );
  }

  /**
   * Close/complete a task
   */
  async closeTask(taskId: string): Promise<void> {
    await this.request(`/tasks/${taskId}/close`, {
      method: 'POST',
    });
  }

  /**
   * Reopen a task
   */
  async reopenTask(taskId: string): Promise<void> {
    await this.request(`/tasks/${taskId}/reopen`, {
      method: 'POST',
    });
  }

  /**
   * Delete a task
   */
  async deleteTask(taskId: string): Promise<void> {
    await this.request(`/tasks/${taskId}`, {
      method: 'DELETE',
    });
  }

  // ========================================
  // PROJECT OPERATIONS
  // ========================================

  /**
   * Get all projects
   */
  async getProjects(): Promise<TodoistProject[]> {
    return this.request('/projects', {}, TodoistProjectArraySchema);
  }

  /**
   * Get a specific project by ID
   */
  async getProject(projectId: string): Promise<TodoistProject> {
    return this.request(`/projects/${projectId}`, {}, TodoistProjectSchema);
  }

  /**
   * Create a new project
   */
  async createProject(data: CreateProjectRequest): Promise<TodoistProject> {
    // Validate request data
    const validated = CreateProjectRequestSchema.parse(data);

    return this.request(
      '/projects',
      {
        method: 'POST',
        body: JSON.stringify(validated),
      },
      TodoistProjectSchema
    );
  }

  // ========================================
  // LABEL OPERATIONS
  // ========================================

  /**
   * Get all labels
   */
  async getLabels(): Promise<TodoistLabel[]> {
    return this.request('/labels', {}, TodoistLabelArraySchema);
  }

  // ========================================
  // COMMENT OPERATIONS
  // ========================================

  /**
   * Get all comments for a task
   */
  async getTaskComments(taskId: string): Promise<TodoistComment[]> {
    return this.request(
      `/comments?task_id=${taskId}`,
      {},
      TodoistCommentArraySchema
    );
  }

  /**
   * Create a comment on a task
   */
  async createComment(taskId: string, content: string): Promise<TodoistComment> {
    return this.request(
      '/comments',
      {
        method: 'POST',
        body: JSON.stringify({ task_id: taskId, content }),
      },
      TodoistCommentSchema
    );
  }
}
