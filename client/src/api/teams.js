import { apiRequest } from "./http"
import { fetchActiveRaid } from "./raids"
import { Roles, TaskStatus } from "@/constants"

async function enrichTeamSummary(team, currentUserID) {
  const [members, tasks, activeRaid] = await Promise.all([
    apiRequest(`/teams/${team.id}/members`).catch(() => []),
    apiRequest(`/teams/${team.id}/tasks`).catch(() => []),
    fetchActiveRaid(team.id).catch(() => null),
  ])

  const membership = members.find((member) => member.id === currentUserID)
  const myClaimedCount = tasks.filter(
    (task) => task.status === TaskStatus.Claimed && task.assigneeID === currentUserID,
  ).length
  const openTasksCount = tasks.filter((task) => task.status === TaskStatus.Open).length

  return {
    ...team,
    role: membership?.role ?? Roles.Member,
    memberCount: members.length,
    myClaimedCount,
    openTasksCount,
    activeRaid,
  }
}

export async function fetchTeams(currentUserID) {
  const teams = await apiRequest("/teams")

  return Promise.all(teams.map((team) => enrichTeamSummary(team, currentUserID)))
}

export async function fetchTeam(teamID, currentUserID) {
  const team = await apiRequest(`/teams/${teamID}`)

  return enrichTeamSummary(team, currentUserID)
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
