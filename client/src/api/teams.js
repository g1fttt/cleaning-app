import { apiRequest } from "./http"

export function fetchTeams() {
  return apiRequest("/teams")
}

export function fetchTeam(teamID) {
  return apiRequest(`/teams/${teamID}`)
}

export function fetchTeamMembers(teamID) {
  return apiRequest(`/teams/${teamID}/members`)
}

export function createTeam({ name, maxClaimedTasks }) {
  return apiRequest("/teams/create", {
    method: "POST",
    body: { name, maxClaimedTasks },
  })
}

export function updateTeam(teamID, { name, maxClaimedTasks }) {
  return apiRequest(`/teams/${teamID}/edit`, {
    method: "PUT",
    body: { name, maxClaimedTasks },
  })
}

export function joinTeamByCode(inviteCode) {
  return apiRequest("/teams/join", {
    method: "POST",
    body: { inviteCode },
  })
}

export function deleteTeam(teamID) {
  return apiRequest(`/teams/${teamID}/delete`, { method: "DELETE" })
}
