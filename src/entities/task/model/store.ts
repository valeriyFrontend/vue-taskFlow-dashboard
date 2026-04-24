import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { taskApi } from '@/entities/task/api/task-api'
import type { CreateTaskPayload, TaskItem, UpdateTaskPayload } from './types'

const STORAGE_KEY = 'taskflow.tasks.v1'

function loadTasks(): TaskItem[] {
  if (typeof window === 'undefined') {
    return []
  }

  const rawData = window.localStorage.getItem(STORAGE_KEY)
  if (!rawData) {
    return []
  }

  try {
    const parsedData = JSON.parse(rawData)
    if (!Array.isArray(parsedData)) {
      return []
    }

    return parsedData.filter((task): task is TaskItem => {
      return (
        typeof task?.id === 'string' &&
        typeof task?.title === 'string' &&
        typeof task?.description === 'string' &&
        typeof task?.priority === 'string' &&
        typeof task?.completed === 'boolean' &&
        typeof task?.createdAt === 'string'
      )
    })
  } catch {
    return []
  }
}

export const useTasksStore = defineStore('tasks', () => {
  const tasks = ref<TaskItem[]>(loadTasks())
  const isSyncing = ref(false)
  const lastError = ref<string | null>(null)

  const totalTasks = computed(() => tasks.value.length)
  const completedTasks = computed(() => tasks.value.filter((task) => task.completed).length)
  const activeTasks = computed(() => totalTasks.value - completedTasks.value)

  function startSync() {
    isSyncing.value = true
    lastError.value = null
  }

  function failSync(message: string) {
    lastError.value = message
    isSyncing.value = false
  }

  function finishSync() {
    isSyncing.value = false
  }

  async function addTask(payload: CreateTaskPayload) {
    const normalizedTitle = payload.title.trim()
    if (!normalizedTitle) {
      return
    }

    const optimisticTask: TaskItem = {
      id: crypto.randomUUID(),
      title: normalizedTitle,
      description: payload.description?.trim() ?? '',
      priority: payload.priority,
      dueDate: payload.dueDate || null,
      completed: false,
      createdAt: new Date().toISOString(),
    }

    tasks.value.unshift(optimisticTask)
    startSync()

    try {
      await taskApi.createTask(optimisticTask)
      finishSync()
    } catch {
      tasks.value = tasks.value.filter((task) => task.id !== optimisticTask.id)
      failSync('Failed to create task. Please try again.')
    }
  }

  async function updateTask(taskId: string, payload: UpdateTaskPayload) {
    const targetTask = tasks.value.find((task) => task.id === taskId)
    if (!targetTask) {
      return
    }

    const previousSnapshot = { ...targetTask }

    if (payload.title !== undefined) {
      const normalizedTitle = payload.title.trim()
      if (!normalizedTitle) {
        return
      }
      targetTask.title = normalizedTitle
    }

    if (payload.description !== undefined) {
      targetTask.description = payload.description.trim()
    }

    if (payload.priority !== undefined) {
      targetTask.priority = payload.priority
    }

    if (payload.dueDate !== undefined) {
      targetTask.dueDate = payload.dueDate || null
    }

    startSync()
    try {
      await taskApi.updateTask(taskId, payload)
      finishSync()
    } catch {
      Object.assign(targetTask, previousSnapshot)
      failSync('Failed to update task. Your changes were reverted.')
    }
  }

  async function toggleTask(taskId: string) {
    const targetTask = tasks.value.find((task) => task.id === taskId)
    if (!targetTask) {
      return
    }

    const previousCompleted = targetTask.completed
    targetTask.completed = !targetTask.completed

    startSync()
    try {
      await taskApi.toggleTask(taskId, targetTask.completed)
      finishSync()
    } catch {
      targetTask.completed = previousCompleted
      failSync('Failed to update task status. Please retry.')
    }
  }

  async function removeTask(taskId: string) {
    const previousTasks = [...tasks.value]
    tasks.value = tasks.value.filter((task) => task.id !== taskId)

    startSync()
    try {
      await taskApi.removeTask(taskId)
      finishSync()
    } catch {
      tasks.value = previousTasks
      failSync('Failed to delete task. The task was restored.')
    }
  }

  async function clearCompleted() {
    const previousTasks = [...tasks.value]
    const completedIds = tasks.value.filter((task) => task.completed).map((task) => task.id)
    tasks.value = tasks.value.filter((task) => !task.completed)

    startSync()
    try {
      await taskApi.clearCompleted(completedIds)
      finishSync()
    } catch {
      tasks.value = previousTasks
      failSync('Failed to clear completed tasks. Please try again.')
    }
  }

  async function reorderTasks(sourceId: string, targetId: string) {
    if (sourceId === targetId) {
      return
    }

    const sourceIndex = tasks.value.findIndex((task) => task.id === sourceId)
    const targetIndex = tasks.value.findIndex((task) => task.id === targetId)
    if (sourceIndex === -1 || targetIndex === -1) {
      return
    }

    const previousTasks = [...tasks.value]
    const [movedTask] = tasks.value.splice(sourceIndex, 1)
    if (!movedTask) {
      tasks.value = previousTasks
      return
    }
    tasks.value.splice(targetIndex, 0, movedTask)

    startSync()
    try {
      await taskApi.reorderTasks(tasks.value.map((task) => task.id))
      finishSync()
    } catch {
      tasks.value = previousTasks
      failSync('Failed to reorder tasks. Previous order restored.')
    }
  }

  function clearError() {
    lastError.value = null
  }

  watch(
    tasks,
    (nextTasks) => {
      if (typeof window === 'undefined') {
        return
      }

      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextTasks))
    },
    { deep: true },
  )

  return {
    tasks,
    totalTasks,
    completedTasks,
    activeTasks,
    isSyncing,
    lastError,
    addTask,
    updateTask,
    toggleTask,
    removeTask,
    clearCompleted,
    reorderTasks,
    clearError,
  }
})
