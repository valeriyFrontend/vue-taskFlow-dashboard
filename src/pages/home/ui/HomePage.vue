<script setup lang="ts">
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import type { TaskItem, TaskPriority } from '@/entities/task/model/types'
import { useTasksStore } from '@/entities/task/model/store'

type TaskFilter = 'all' | 'active' | 'completed'

const tasksStore = useTasksStore()
const { tasks, totalTasks, completedTasks, activeTasks, isSyncing, lastError } = storeToRefs(tasksStore)

const title = ref('')
const description = ref('')
const priority = ref<TaskPriority>('medium')
const dueDate = ref('')
const filter = ref<TaskFilter>('all')
const searchQuery = ref('')
const draggedTaskId = ref<string | null>(null)
const dropTargetTaskId = ref<string | null>(null)
const editingTaskId = ref<string | null>(null)
const editTitle = ref('')
const editDescription = ref('')
const editPriority = ref<TaskPriority>('medium')
const editDueDate = ref('')

const normalizedSearch = computed(() => searchQuery.value.trim().toLowerCase())

const filteredTasks = computed(() => {
  return tasks.value.filter((task) => {
    const matchesFilter =
      filter.value === 'all' ||
      (filter.value === 'active' && !task.completed) ||
      (filter.value === 'completed' && task.completed)

    if (!normalizedSearch.value) {
      return matchesFilter
    }

    const isTextMatch =
      task.title.toLowerCase().includes(normalizedSearch.value) ||
      task.description.toLowerCase().includes(normalizedSearch.value)

    return matchesFilter && isTextMatch
  })
})

async function createTask() {
  if (!title.value.trim()) {
    return
  }

  await tasksStore.addTask({
    title: title.value,
    description: description.value,
    priority: priority.value,
    dueDate: dueDate.value,
  })

  if (lastError.value) {
    return
  }

  title.value = ''
  description.value = ''
  priority.value = 'medium'
  dueDate.value = ''
}

function getPriorityBadgeClass(taskPriority: TaskItem['priority']) {
  return {
    low: taskPriority === 'low',
    medium: taskPriority === 'medium',
    high: taskPriority === 'high',
  }
}

function beginEdit(task: TaskItem) {
  editingTaskId.value = task.id
  editTitle.value = task.title
  editDescription.value = task.description
  editPriority.value = task.priority
  editDueDate.value = task.dueDate ?? ''
}

function cancelEdit() {
  editingTaskId.value = null
}

async function saveEdit(taskId: string) {
  if (!editTitle.value.trim()) {
    return
  }

  await tasksStore.updateTask(taskId, {
    title: editTitle.value,
    description: editDescription.value,
    priority: editPriority.value,
    dueDate: editDueDate.value || null,
  })

  if (!lastError.value) {
    editingTaskId.value = null
  }
}

function onDragStart(event: DragEvent, taskId: string) {
  const dragOrigin = event.target as HTMLElement | null
  const blockedFromDrag =
    dragOrigin?.closest('input, textarea, select, button, a, label, .edit-form, .task-actions') ?? null
  if (blockedFromDrag) {
    event.preventDefault()
    return
  }

  if (event.dataTransfer) {
    event.dataTransfer.setData('text/plain', taskId)
    event.dataTransfer.effectAllowed = 'move'
  }
  draggedTaskId.value = taskId
}

function onDragEnd() {
  draggedTaskId.value = null
  dropTargetTaskId.value = null
}

function onDragOver(event: DragEvent) {
  event.preventDefault()
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'move'
  }
}

function onDragEnter(targetTaskId: string) {
  dropTargetTaskId.value = targetTaskId
}

function onDrop(event: DragEvent, targetTaskId: string) {
  event.preventDefault()
  const sourceTaskId = draggedTaskId.value || event.dataTransfer?.getData('text/plain')
  if (!sourceTaskId || sourceTaskId === targetTaskId) {
    return
  }

  void tasksStore.reorderTasks(sourceTaskId, targetTaskId)
  draggedTaskId.value = null
  dropTargetTaskId.value = null
}

function moveTask(taskId: string, direction: 'up' | 'down') {
  const currentIndex = filteredTasks.value.findIndex((task) => task.id === taskId)
  if (currentIndex === -1) {
    return
  }

  const targetTask = filteredTasks.value[direction === 'up' ? currentIndex - 1 : currentIndex + 1]
  if (!targetTask) {
    return
  }

  void tasksStore.reorderTasks(taskId, targetTask.id)
}

function onToggleTask(taskId: string) {
  void tasksStore.toggleTask(taskId)
}

function onDeleteTask(taskId: string) {
  void tasksStore.removeTask(taskId)
}

function onClearCompleted() {
  void tasksStore.clearCompleted()
}
</script>

<template>
  <section class="taskflow">
    <header class="hero">
      <p class="eyebrow">Portfolio Pet Project</p>
      <h1>TaskFlow Dashboard</h1>
      <p class="subtitle">
        A production-style Vue 3 + TypeScript app with Pinia state management, local persistence,
        filtering, editing, drag-and-drop reorder, and optimistic updates.
      </p>
    </header>

    <section v-if="isSyncing || lastError" class="sync-status" role="status" aria-live="polite">
      <p v-if="isSyncing">Syncing changes with API...</p>
      <p v-else-if="lastError">
        {{ lastError }}
        <button type="button" class="text-button" @click="tasksStore.clearError">Dismiss</button>
      </p>
    </section>

    <section class="stats">
      <article class="stat-card">
        <p class="stat-label">Total</p>
        <p class="stat-value">{{ totalTasks }}</p>
      </article>
      <article class="stat-card">
        <p class="stat-label">Active</p>
        <p class="stat-value">{{ activeTasks }}</p>
      </article>
      <article class="stat-card">
        <p class="stat-label">Completed</p>
        <p class="stat-value">{{ completedTasks }}</p>
      </article>
    </section>

    <section class="panel">
      <h2>Create task</h2>
      <form class="task-form" @submit.prevent="createTask">
        <label class="field">
          <span>Title</span>
          <input
            v-model="title"
            type="text"
            name="title"
            placeholder="Add a task title..."
            required
            :disabled="isSyncing"
          />
        </label>

        <label class="field">
          <span>Description</span>
          <textarea
            v-model="description"
            name="description"
            rows="3"
            placeholder="Optional details about the task"
            :disabled="isSyncing"
          />
        </label>

        <div class="form-row">
          <label class="field">
            <span>Priority</span>
            <select v-model="priority" name="priority" :disabled="isSyncing">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>

          <label class="field">
            <span>Due date</span>
            <input v-model="dueDate" type="date" name="dueDate" :disabled="isSyncing" />
          </label>
        </div>

        <button type="submit" :disabled="isSyncing">Add task</button>
      </form>
    </section>

    <section class="panel">
      <div class="tasks-toolbar">
        <h2>Tasks</h2>
        <div class="controls">
          <input
            v-model="searchQuery"
            type="search"
            name="search"
            placeholder="Search by title or description"
            :disabled="isSyncing"
          />
          <select v-model="filter" name="filter" :disabled="isSyncing">
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
          <button type="button" class="secondary" :disabled="isSyncing" @click="onClearCompleted">
            Clear completed
          </button>
        </div>
      </div>

      <ul v-if="filteredTasks.length" class="task-list">
        <li
          v-for="task in filteredTasks"
          :key="task.id"
          class="task-item"
          :class="{
            done: task.completed,
            dragging: draggedTaskId === task.id,
            'drop-target': dropTargetTaskId === task.id && draggedTaskId !== task.id,
          }"
          draggable="true"
          @dragstart="onDragStart($event, task.id)"
          @dragend="onDragEnd"
          @dragover="onDragOver"
          @dragenter="onDragEnter(task.id)"
          @drop="onDrop($event, task.id)"
        >
          <div class="task-main">
            <span class="drag-handle" aria-hidden="true">::</span>
            <template v-if="editingTaskId === task.id">
              <form class="edit-form" @submit.prevent="saveEdit(task.id)">
                <label class="field">
                  <span>Title</span>
                  <input v-model="editTitle" type="text" required :disabled="isSyncing" />
                </label>
                <label class="field">
                  <span>Description</span>
                  <textarea v-model="editDescription" rows="2" :disabled="isSyncing" />
                </label>
                <div class="form-row">
                  <label class="field">
                    <span>Priority</span>
                    <select v-model="editPriority" :disabled="isSyncing">
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </label>
                  <label class="field">
                    <span>Due date</span>
                    <input v-model="editDueDate" type="date" :disabled="isSyncing" />
                  </label>
                </div>
                <div class="edit-actions">
                  <button type="submit" :disabled="isSyncing">Save</button>
                  <button type="button" class="secondary" :disabled="isSyncing" @click="cancelEdit">
                    Cancel
                  </button>
                </div>
              </form>
            </template>
            <template v-else>
              <label class="task-check">
                <input
                  type="checkbox"
                  :checked="task.completed"
                  :aria-label="`Mark ${task.title} as completed`"
                  :disabled="isSyncing"
                  @change="onToggleTask(task.id)"
                />
                <div>
                  <p class="task-title">{{ task.title }}</p>
                  <p v-if="task.description" class="task-description">{{ task.description }}</p>
                  <div class="meta">
                    <span class="badge" :class="getPriorityBadgeClass(task.priority)">{{ task.priority }}</span>
                    <span v-if="task.dueDate">Due: {{ task.dueDate }}</span>
                  </div>
                </div>
              </label>
            </template>
          </div>
          <div class="task-actions">
            <button
              v-if="editingTaskId !== task.id"
              type="button"
              class="secondary"
              :disabled="isSyncing"
              @click="beginEdit(task)"
            >
              Edit
            </button>
            <button type="button" class="secondary icon" :disabled="isSyncing" @click="moveTask(task.id, 'up')">
              ↑
            </button>
            <button type="button" class="secondary icon" :disabled="isSyncing" @click="moveTask(task.id, 'down')">
              ↓
            </button>
            <button type="button" class="danger" :disabled="isSyncing" @click="onDeleteTask(task.id)">
              Delete
            </button>
          </div>
        </li>
      </ul>

      <p v-else class="empty-state">No tasks found. Create your first task to get started.</p>
      <p class="hint">Tip: drag tasks by `::` to reorder them.</p>
    </section>
  </section>
</template>

<style scoped>
.taskflow {
  display: grid;
  gap: 1.25rem;
}

.hero {
  display: grid;
  gap: 0.5rem;
  padding: 1.25rem;
  border: 1px solid var(--color-border);
  border-radius: 14px;
  background:
    radial-gradient(circle at top right, #42b88324, transparent 45%),
    var(--color-background-soft);
}

.eyebrow {
  margin: 0;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

h1,
h2,
p {
  margin: 0;
}

h1,
h2 {
  color: var(--color-heading);
}

.subtitle {
  max-width: 70ch;
  opacity: 0.9;
}

.sync-status {
  border: 1px solid var(--color-border);
  border-radius: 10px;
  padding: 0.75rem 1rem;
  background: var(--color-background-soft);
}

.text-button {
  margin-left: 0.4rem;
  background: transparent;
  border: none;
  padding: 0;
  color: #42b883;
}

.stats {
  display: grid;
  gap: 0.75rem;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.stat-card,
.panel {
  border: 1px solid var(--color-border);
  border-radius: 14px;
  background: var(--color-background-soft);
}

.stat-card {
  padding: 1rem;
}

.stat-label {
  font-size: 0.875rem;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--color-heading);
}

.panel {
  padding: 1rem;
  display: grid;
  gap: 0.75rem;
  box-shadow: 0 10px 25px #1018280d;
}

.task-form,
.edit-form {
  display: grid;
  gap: 0.75rem;
}

.field {
  display: grid;
  gap: 0.35rem;
}

.field span {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-heading);
}

input,
textarea,
select,
button {
  font: inherit;
}

input,
textarea,
select {
  border: 1px solid var(--color-border);
  border-radius: 10px;
  padding: 0.6rem 0.75rem;
  background: color-mix(in oklab, var(--color-background) 92%, #ffffff 8%);
  color: var(--color-text);
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    background-color 0.2s ease;
}

input::placeholder,
textarea::placeholder {
  color: color-mix(in oklab, var(--color-text) 60%, transparent 40%);
}

textarea {
  resize: vertical;
  min-height: 92px;
}

input:hover,
textarea:hover,
select:hover {
  border-color: var(--color-border-hover);
}

input:focus-visible,
textarea:focus-visible,
select:focus-visible {
  outline: none;
  border-color: #42b883;
  box-shadow: 0 0 0 3px #42b8832e;
  background: var(--color-background);
}

button {
  border: 1px solid transparent;
  border-radius: 10px;
  padding: 0.55rem 0.9rem;
  background: #42b883;
  color: #fff;
  cursor: pointer;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

button.secondary {
  background: transparent;
  color: var(--color-text);
  border-color: var(--color-border);
}

button.danger {
  background: #d64f4f;
}

.form-row {
  display: grid;
  gap: 0.75rem;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.tasks-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.controls {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.task-list {
  list-style: none;
  display: grid;
  gap: 0.75rem;
  padding: 0;
  margin: 0;
}

.task-item {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 0.75rem;
  background: var(--color-background);
  transition:
    border-color 0.2s ease,
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.task-item:hover {
  border-color: var(--color-border-hover);
  box-shadow: 0 8px 20px #10182812;
}

.task-item.dragging {
  opacity: 0.65;
  transform: scale(0.995);
}

.task-item.drop-target {
  border-color: #42b883;
  box-shadow: 0 0 0 2px #42b88333;
}

.task-main {
  display: flex;
  gap: 0.75rem;
  align-items: flex-start;
  flex: 1;
}

.drag-handle {
  user-select: none;
  color: var(--color-text);
  opacity: 0.7;
  padding-top: 0.25rem;
  cursor: grab;
  font-weight: 700;
}

.drag-handle:active {
  cursor: grabbing;
}

.task-check {
  display: flex;
  gap: 0.75rem;
}

.task-title {
  color: var(--color-heading);
  font-weight: 600;
}

.task-description {
  margin-top: 0.2rem;
  font-size: 0.92rem;
}

.meta {
  margin-top: 0.35rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.8rem;
}

.badge {
  border-radius: 999px;
  padding: 0.15rem 0.5rem;
  text-transform: capitalize;
}

.badge.low {
  background: #8fa8ff33;
}

.badge.medium {
  background: #ffc55b33;
}

.badge.high {
  background: #ff7f7f33;
}

.task-item.done .task-title {
  text-decoration: line-through;
  opacity: 0.7;
}

.task-actions,
.edit-actions {
  display: flex;
  gap: 0.5rem;
  align-items: flex-start;
  flex-wrap: wrap;
}

button.icon {
  min-width: 40px;
  padding-inline: 0.55rem;
}

.hint {
  font-size: 0.85rem;
  opacity: 0.8;
}

.empty-state {
  border: 1px dashed var(--color-border);
  border-radius: 10px;
  padding: 1rem;
}

@media (max-width: 900px) {
  .stats {
    grid-template-columns: 1fr;
  }

  .form-row {
    grid-template-columns: 1fr;
  }

  .task-item {
    flex-direction: column;
  }
}
</style>
