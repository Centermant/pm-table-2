// Типы данных приложения

export type TaskStatus = 'planned' | 'in_progress' | 'testing' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';
export type ProjectStatus = 'active' | 'completed' | 'archived';
export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  position: string;
  avatar?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  project_id: string;
  assignee_id: string;
  created_by: string;
  start_date: string;
  end_date: string;
  duration_days: number;
  tags: string[];
  estimated_hours: number;
  actual_hours: number;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  start_date: string;
  end_date: string;
  budget: number;
  progress: number;
  owner_id: string;
  team_ids: string[];
  client_organization?: string; // Организация-заказчик
  created_at: string;
  updated_at: string;
}