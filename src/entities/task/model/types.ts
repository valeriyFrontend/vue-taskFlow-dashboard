export type TaskPriority = 'low' | 'medium' | 'high'

export interface TaskItem {
  id: string
  title: string
  description: string
  priority: TaskPriority
  dueDate: string | null
  completed: boolean
  createdAt: string
}

export interface CreateTaskPayload {
  title: string
  description?: string
  priority: TaskPriority
  dueDate?: string
}

export interface UpdateTaskPayload {
  title?: string
  description?: string
  priority?: TaskPriority
  dueDate?: string | null
}
