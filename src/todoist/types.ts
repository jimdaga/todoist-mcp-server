/**
 * TypeScript types for Todoist REST API v2
 * Based on: https://developer.todoist.com/rest/v2/
 */

/**
 * Due date information for a task
 */
export interface TodoistDue {
  /** Due date in YYYY-MM-DD format */
  date: string;
  /** Whether the due date is recurring */
  is_recurring: boolean;
  /** Due datetime in RFC3339 format (if time is set) */
  datetime?: string;
  /** Human-readable due date string */
  string: string;
  /** Timezone for the due date */
  timezone?: string;
}

/**
 * Duration of a task
 */
export interface TodoistDuration {
  /** Duration amount */
  amount: number;
  /** Duration unit (minute or day) */
  unit: 'minute' | 'day';
}

/**
 * Task object from Todoist API
 */
export interface TodoistTask {
  /** Unique task ID */
  id: string;
  /** Project ID the task belongs to */
  project_id: string;
  /** Section ID the task belongs to */
  section_id?: string | null;
  /** Task content/title */
  content: string;
  /** Task description (markdown supported) */
  description?: string;
  /** Whether the task is completed */
  is_completed: boolean;
  /** Array of label names */
  labels: string[];
  /** Parent task ID (for subtasks) */
  parent_id?: string | null;
  /** Task order */
  order: number;
  /** Priority from 1 (normal) to 4 (urgent) */
  priority: 1 | 2 | 3 | 4;
  /** Due date information */
  due?: TodoistDue | null;
  /** Task URL in Todoist */
  url: string;
  /** Number of comments */
  comment_count: number;
  /** Task creation timestamp */
  created_at: string;
  /** User ID of the task creator */
  creator_id: string;
  /** User ID of the assignee */
  assignee_id?: string | null;
  /** Assigned user ID */
  assigner_id?: string | null;
  /** Duration of the task */
  duration?: TodoistDuration | null;
  /** Deadline for the task */
  deadline?: string | null;
}

/**
 * Project object from Todoist API
 */
export interface TodoistProject {
  /** Unique project ID */
  id: string;
  /** Project name */
  name: string;
  /** Project color name */
  color: string;
  /** Parent project ID (for sub-projects) */
  parent_id?: string | null;
  /** Project order */
  order: number;
  /** Number of comments */
  comment_count: number;
  /** Whether the project is shared */
  is_shared: boolean;
  /** Whether the project is favorited */
  is_favorite: boolean;
  /** Whether this is the inbox project */
  is_inbox_project: boolean;
  /** Whether this is a team inbox */
  is_team_inbox: boolean;
  /** View style: list or board */
  view_style: 'list' | 'board';
  /** Project URL in Todoist */
  url: string;
}

/**
 * Label object from Todoist API
 */
export interface TodoistLabel {
  /** Unique label ID */
  id: string;
  /** Label name */
  name: string;
  /** Label color name */
  color: string;
  /** Label order */
  order: number;
  /** Whether the label is favorited */
  is_favorite: boolean;
}

/**
 * Section object from Todoist API
 */
export interface TodoistSection {
  /** Unique section ID */
  id: string;
  /** Project ID the section belongs to */
  project_id: string;
  /** Section name */
  name: string;
  /** Section order */
  order: number;
}

/**
 * Comment object from Todoist API
 */
export interface TodoistComment {
  /** Unique comment ID */
  id: string;
  /** Task ID (if comment is on a task) */
  task_id?: string;
  /** Project ID (if comment is on a project) */
  project_id?: string;
  /** Comment content */
  content: string;
  /** Posted timestamp */
  posted_at: string;
  /** Attachment information */
  attachment?: {
    file_name: string;
    file_type: string;
    file_url: string;
    resource_type: string;
  };
}

/**
 * Request payload for creating a task
 */
export interface CreateTaskRequest {
  /** Task content/title (required) */
  content: string;
  /** Task description */
  description?: string;
  /** Project ID */
  project_id?: string;
  /** Section ID */
  section_id?: string;
  /** Parent task ID (for subtasks) */
  parent_id?: string;
  /** Task order */
  order?: number;
  /** Array of label IDs */
  label_ids?: string[];
  /** Priority from 1 (normal) to 4 (urgent) */
  priority?: 1 | 2 | 3 | 4;
  /** Due date string in natural language */
  due_string?: string;
  /** Due date in YYYY-MM-DD format */
  due_date?: string;
  /** Due datetime in RFC3339 format */
  due_datetime?: string;
  /** Language for due_string parsing */
  due_lang?: string;
  /** Assignee user ID */
  assignee_id?: string;
  /** Duration amount */
  duration?: number;
  /** Duration unit */
  duration_unit?: 'minute' | 'day';
}

/**
 * Request payload for updating a task
 */
export interface UpdateTaskRequest {
  /** Task content/title */
  content?: string;
  /** Task description */
  description?: string;
  /** Array of label IDs */
  label_ids?: string[];
  /** Priority from 1 (normal) to 4 (urgent) */
  priority?: 1 | 2 | 3 | 4;
  /** Due date string in natural language */
  due_string?: string;
  /** Due date in YYYY-MM-DD format */
  due_date?: string;
  /** Due datetime in RFC3339 format */
  due_datetime?: string;
  /** Language for due_string parsing */
  due_lang?: string;
  /** Assignee user ID */
  assignee_id?: string;
  /** Duration amount */
  duration?: number;
  /** Duration unit */
  duration_unit?: 'minute' | 'day';
}

/**
 * Request payload for creating a project
 */
export interface CreateProjectRequest {
  /** Project name (required) */
  name: string;
  /** Parent project ID */
  parent_id?: string;
  /** Project color */
  color?: string;
  /** Whether to favorite the project */
  is_favorite?: boolean;
  /** View style */
  view_style?: 'list' | 'board';
}

/**
 * Query parameters for listing tasks
 */
export interface ListTasksParams {
  /** Filter by project ID */
  project_id?: string;
  /** Filter by section ID */
  section_id?: string;
  /** Filter by label ID */
  label_id?: string;
  /** Todoist filter query */
  filter?: string;
  /** Language for filter */
  lang?: string;
  /** Task IDs to retrieve */
  ids?: string[];
}
