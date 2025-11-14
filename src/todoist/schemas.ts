/**
 * Zod validation schemas for Todoist API
 * Provides runtime type validation for requests and responses
 */

import { z } from 'zod';

/**
 * Due date schema
 */
export const TodoistDueSchema = z.object({
  date: z.string(),
  is_recurring: z.boolean(),
  datetime: z.string().optional(),
  string: z.string(),
  timezone: z.string().optional(),
});

/**
 * Duration schema
 */
export const TodoistDurationSchema = z.object({
  amount: z.number(),
  unit: z.enum(['minute', 'day']),
});

/**
 * Task schema
 */
export const TodoistTaskSchema = z.object({
  id: z.string(),
  project_id: z.string(),
  section_id: z.string().nullable().optional(),
  content: z.string(),
  description: z.string().optional(),
  is_completed: z.boolean(),
  labels: z.array(z.string()),
  parent_id: z.string().nullable().optional(),
  order: z.number(),
  priority: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  due: TodoistDueSchema.nullable().optional(),
  url: z.string(),
  comment_count: z.number(),
  created_at: z.string(),
  creator_id: z.string(),
  assignee_id: z.string().nullable().optional(),
  assigner_id: z.string().nullable().optional(),
  duration: TodoistDurationSchema.nullable().optional(),
  deadline: z.string().nullable().optional(),
});

/**
 * Project schema
 */
export const TodoistProjectSchema = z.object({
  id: z.string(),
  name: z.string(),
  color: z.string(),
  parent_id: z.string().nullable().optional(),
  order: z.number(),
  comment_count: z.number(),
  is_shared: z.boolean(),
  is_favorite: z.boolean(),
  is_inbox_project: z.boolean(),
  is_team_inbox: z.boolean(),
  view_style: z.enum(['list', 'board']),
  url: z.string(),
});

/**
 * Label schema
 */
export const TodoistLabelSchema = z.object({
  id: z.string(),
  name: z.string(),
  color: z.string(),
  order: z.number(),
  is_favorite: z.boolean(),
});

/**
 * Section schema
 */
export const TodoistSectionSchema = z.object({
  id: z.string(),
  project_id: z.string(),
  name: z.string(),
  order: z.number(),
});

/**
 * Comment attachment schema
 */
export const CommentAttachmentSchema = z.object({
  file_name: z.string(),
  file_type: z.string(),
  file_url: z.string(),
  resource_type: z.string(),
});

/**
 * Comment schema
 */
export const TodoistCommentSchema = z.object({
  id: z.string(),
  task_id: z.string().optional(),
  project_id: z.string().optional(),
  content: z.string(),
  posted_at: z.string(),
  attachment: CommentAttachmentSchema.optional(),
});

/**
 * Create task request schema
 */
export const CreateTaskRequestSchema = z.object({
  content: z.string().min(1, 'Task content is required'),
  description: z.string().optional(),
  project_id: z.string().optional(),
  section_id: z.string().optional(),
  parent_id: z.string().optional(),
  order: z.number().optional(),
  label_ids: z.array(z.string()).optional(),
  priority: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).optional(),
  due_string: z.string().optional(),
  due_date: z.string().optional(),
  due_datetime: z.string().optional(),
  due_lang: z.string().optional(),
  assignee_id: z.string().optional(),
  duration: z.number().optional(),
  duration_unit: z.enum(['minute', 'day']).optional(),
});

/**
 * Update task request schema
 */
export const UpdateTaskRequestSchema = z.object({
  content: z.string().min(1).optional(),
  description: z.string().optional(),
  label_ids: z.array(z.string()).optional(),
  priority: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).optional(),
  due_string: z.string().optional(),
  due_date: z.string().optional(),
  due_datetime: z.string().optional(),
  due_lang: z.string().optional(),
  assignee_id: z.string().optional(),
  duration: z.number().optional(),
  duration_unit: z.enum(['minute', 'day']).optional(),
});

/**
 * Create project request schema
 */
export const CreateProjectRequestSchema = z.object({
  name: z.string().min(1, 'Project name is required'),
  parent_id: z.string().optional(),
  color: z.string().optional(),
  is_favorite: z.boolean().optional(),
  view_style: z.enum(['list', 'board']).optional(),
});

/**
 * List tasks params schema
 */
export const ListTasksParamsSchema = z.object({
  project_id: z.string().optional(),
  section_id: z.string().optional(),
  label_id: z.string().optional(),
  filter: z.string().optional(),
  lang: z.string().optional(),
  ids: z.array(z.string()).optional(),
});

/**
 * Array schemas for bulk operations
 */
export const TodoistTaskArraySchema = z.array(TodoistTaskSchema);
export const TodoistProjectArraySchema = z.array(TodoistProjectSchema);
export const TodoistLabelArraySchema = z.array(TodoistLabelSchema);
export const TodoistCommentArraySchema = z.array(TodoistCommentSchema);
