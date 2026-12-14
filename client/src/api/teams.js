import { apiRequest } from "./http"
import { fetchActiveRaid } from "./raids"
import { Roles, TaskStatus } from "@/constants"

const TEAM_OVERRIDES_KEY = "cleaning_app_team_overrides_v1"

function readTeamOverrides() {
  try {
    return JSON.parse(localStorage.getItem(TEAM_OVERRIDES_KEY) || "{}")
  } catch {
    return {}
  }
}

function saveTeamOverride(teamID, patch) {
  const overrides = readTeamOverrides()
  overrides[teamID] = { ...overrides[teamID], ...patch }
  localStorage.setItem(TEAM_OVERRIDES_KEY, JSON.stringify(overrides))
}

function removeTeamOverride(teamID) {
  const overrides = readTeamOverrides()
  delete overrides[teamID]
  localStorage.setItem(TEAM_OVERRIDES_KEY, JSON.stringify(overrides))
}

function applyTeamOverride(team) {
  const override = readTeamOverrides()[team.id]
  if (!override) {
    return team
  }

  return { ...team, ...override }
}

async function fetchActiveRaidIfAvailable(teamID) {
  const { activeRaid } = await fetchActiveRaid(teamID)

  return activeRaid
}

async function enrichTeamSummary(rawTeam, currentUserID) {
  const team = applyTeamOverride(rawTeam)

  const [members, tasks, activeRaid] = await Promise.all([
    apiRequest(`/teams/${team.id}/members`).catch(() => []),
    apiRequest(`/teams/${team.id}/tasks`).catch(() => []),
    fetchActiveRaidIfAvailable(team.id),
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

export async function createTeam({ name, maxClaimedTasks }) {
  const created = await apiRequest("/teams/create", {
    method: "POST",
    body: { name },
  })

  if (maxClaimedTasks && maxClaimedTasks !== 3) {
    const teams = await apiRequest("/teams")
    const matched = teams.find((team) => team.inviteCode === created?.inviteCode)
    if (matched) {
      saveTeamOverride(matched.id, { maxClaimedTasks })
    }
  }

  return created
}

export async function updateTeam(teamID, { name, maxClaimedTasks }) {
  // Temporary client overlay until PUT /api/teams/:teamID is added on the server.
  saveTeamOverride(teamID, { name, maxClaimedTasks })

  return { id: Number(teamID), name, maxClaimedTasks }
}

export function joinTeamByCode(inviteCode) {
  return apiRequest("/teams/join", {
    method: "POST",
    body: { inviteCode },
  })
}

export async function deleteTeam(teamID) {
  await apiRequest(`/teams/${teamID}/delete`, { method: "DELETE" })
  removeTeamOverride(teamID)
}
