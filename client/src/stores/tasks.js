import * as tasksApi from "@/api/tasks"
import { TaskStatus } from "@/constants"
import { useAuthStore } from "@/stores/auth"

import { defineStore } from "pinia"
import { computed, ref } from "vue"

export const useTasksStore = defineStore("tasks", () => {
  const authStore = useAuthStore()

  const tasks = ref([])
  const isLoading = ref(false)

  const currentUserID = computed(() => authStore.user?.id ?? null)

  const mineTasks = computed(() =>
    tasks.value.filter(
      (task) => task.status === TaskStatus.Claimed && task.assigneeID === currentUserID.value,
    ),
  )

  const openTasks = computed(() => tasks.value.filter((task) => task.status === TaskStatus.Open))

  const otherClaimedTasks = computed(() =>
    tasks.value.filter(
      (task) => task.status === TaskStatus.Claimed && task.assigneeID !== currentUserID.value,
    ),
  )

  const doneTasks = computed(() => tasks.value.filter((task) => task.status === TaskStatus.Done))

  async function loadTasks(teamID, { silent = false } = {}) {
    if (!silent) {
      isLoading.value = true
    }

    try {
      tasks.value = await tasksApi.fetchTasks(teamID)
    } finally {
      if (!silent) {
        isLoading.value = false
      }
    }
  }

  async function loadTask(teamID, taskID) {
    return tasksApi.fetchTask(teamID, taskID)
  }

  async function createTask(teamID, payload) {
    await tasksApi.createTask(teamID, payload)
    await loadTasks(teamID)
  }

  async function editTask(teamID, taskID, payload) {
    await tasksApi.editTask(teamID, taskID, payload)
    await loadTasks(teamID)
  }

  async function deleteTask(teamID, taskID) {
    await tasksApi.deleteTask(teamID, taskID)
    await loadTasks(teamID)
  }

  async function claimTask(teamID, taskID) {
    await tasksApi.claimTask(teamID, taskID)
    await loadTasks(teamID)
  }

  async function unclaimTask(teamID, taskID) {
    await tasksApi.unclaimTask(teamID, taskID)
    await loadTasks(teamID)
  }

  async function completeTask(teamID, taskID) {
    const result = await tasksApi.completeTask(teamID, taskID)
    await loadTasks(teamID)

    return result
  }

  return {
    tasks,
    isLoading,
    mineTasks,
    openTasks,
    otherClaimedTasks,
    doneTasks,
    loadTasks,
    loadTask,
    createTask,
    editTask,
    deleteTask,
    claimTask,
    unclaimTask,
    completeTask,
  }
})
