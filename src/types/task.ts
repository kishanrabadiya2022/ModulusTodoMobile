/*
 * Available task priorities.
 */
export type TaskPriority =
  | 'low'
  | 'medium'
  | 'high';


/*
 * Available task categories.
 *
 * Keep these values the same as the backend
 * so API data stays consistent.
 */
export type TaskCategory =
  | 'work'
  | 'study'
  | 'personal'
  | 'shopping'
  | 'other';


/*
 * Complete task returned by the backend.
 */
export interface Task {
  _id: string;

  userId: string;

  title: string;

  description: string;

  dateTime: string;

  deadline: string;

  priority: TaskPriority;

  category: TaskCategory;

  completed: boolean;

  createdAt: string;

  updatedAt: string;
}


/*
 * Data required when creating a task.
 *
 * The backend generates:
 * - _id
 * - userId
 * - completed
 * - createdAt
 * - updatedAt
 */
export interface CreateTaskData {
  title: string;

  description: string;

  dateTime: string;

  deadline: string;

  priority: TaskPriority;

  category: TaskCategory;
}