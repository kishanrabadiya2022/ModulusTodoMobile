import { apiClient } from './client';

import type {
  CreateTaskData,
  Task,
} from '../types/task';


/*
 * Fetch all tasks belonging to the
 * currently authenticated user.
 */
export const getTasks = async (): Promise<Task[]> => {
  const response = await apiClient.get<{
    success: boolean;
    data: Task[];
  }>('/tasks');

  return response.data.data;
};


/*
 * Create a new task.
 *
 * CreateTaskData now includes:
 * - title
 * - description
 * - dateTime
 * - deadline
 * - priority
 * - category
 */
export const createTask = async (
  taskData: CreateTaskData,
): Promise<Task> => {
  const response = await apiClient.post<{
    success: boolean;
    message: string;
    data: Task;
  }>('/tasks', taskData);

  return response.data.data;
};


/*
 * Toggle a task between:
 *
 * completed → pending
 * pending → completed
 */
export const toggleTaskCompletion = async (
  taskId: string,
): Promise<Task> => {
  const response = await apiClient.patch<{
    success: boolean;
    message: string;
    data: Task;
  }>(
    `/tasks/${taskId}/complete`,
  );

  return response.data.data;
};


/*
 * Delete a task belonging to
 * the currently authenticated user.
 */
export const deleteTask = async (
  taskId: string,
): Promise<void> => {
  await apiClient.delete<{
    success: boolean;
    message: string;
  }>(
    `/tasks/${taskId}`,
  );
};