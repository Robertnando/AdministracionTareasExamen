// src/app/models/task.model.ts
export type TaskCategory = 'personal' | 'work' | 'social';
export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus   = 'initial' | 'in-progress' | 'completed';

export interface Task {
  id: string;
  title: string;
  description?: string;
  category: TaskCategory;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;       // ISO string
  reminderDate?: string; // ISO string (opcional)
  notes?: string;

  completed: boolean;
  createdAt: string;
  updatedAt: string;
}
