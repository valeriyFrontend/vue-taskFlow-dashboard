import type { TaskItem, UpdateTaskPayload } from '@/entities/task/model/types'

interface TaskApi {
  createTask: (task: TaskItem) => Promise<void>
  updateTask: (taskId: string, payload: UpdateTaskPayload) => Promise<void>
  toggleTask: (taskId: string, completed: boolean) => Promise<void>
  removeTask: (taskId: string) => Promise<void>
  clearCompleted: (taskIds: string[]) => Promise<void>
  reorderTasks: (taskIds: string[]) => Promise<void>
}

const FAILURE_RATE = 0.12
const LATENCY_MS = { min: 180, max: 520 }

function randomLatency() {
  const range = LATENCY_MS.max - LATENCY_MS.min
  return LATENCY_MS.min + Math.floor(Math.random() * range)
}

function maybeFail(rate = FAILURE_RATE) {
  if (Math.random() < rate) {
    throw new Error('Mock API failure')
  }
}

async function simulateRequest(failureRate?: number) {
  await new Promise((resolve) => {
    window.setTimeout(resolve, randomLatency())
  })
  maybeFail(failureRate)
}

export const taskApi: TaskApi = {
  async createTask() {
    await simulateRequest()
  },
  async updateTask() {
    await simulateRequest()
  },
  async toggleTask() {
    await simulateRequest()
  },
  async removeTask() {
    await simulateRequest()
  },
  async clearCompleted() {
    await simulateRequest()
  },
  async reorderTasks() {
    await simulateRequest(0.02)
  },
}
