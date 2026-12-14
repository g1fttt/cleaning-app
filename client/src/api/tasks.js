import { apiRequest } from "./http"

function formatTaskPayload({ title, difficulty, category }) {
  const payload = { title, difficulty }
  const trimmedCategory = category?.trim()
  if (trimmedCategory) {
    payload.category = trimmedCategory
  }

  return payload
}

export function fetchTasks(teamID) {
  return apiRequest(`/teams/${teamID}/tasks`)
}

export function fetchTask(teamID, taskID) {
  return apiRequest(`/teams/${teamID}/tasks/${taskID}`)
}

export function createTask(teamID, task) {
  return apiRequest(`/teams/${teamID}/tasks/create`, {
    method: "POST",
    body: formatTaskPayload(task),
  })
}

export function editTask(teamID, taskID, task) {
  return apiRequest(`/teams/${teamID}/tasks/${taskID}/edit`, {
    method: "PUT",
    body: formatTaskPayload(task),
  })
}

export function deleteTask(teamID, taskID) {
  return apiRequest(`/teams/${teamID}/tasks/${taskID}/delete`, {
    method: "DELETE",
  })
}

export function claimTask(teamID, taskID) {
  return apiRequest(`/teams/${teamID}/tasks/${taskID}/claim`, {
    method: "POST",
  })
}

export function unclaimTask(teamID, taskID) {
  return apiRequest(`/teams/${teamID}/tasks/${taskID}/unclaim`, {
    method: "POST",
  })
}

export function completeTask(teamID, taskID) {
  return apiRequest(`/teams/${teamID}/tasks/${taskID}/complete`, {
    method: "POST",
  })
}
