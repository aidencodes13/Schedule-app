export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate?: string;
  created_at?: string;
  completed?: boolean;
}