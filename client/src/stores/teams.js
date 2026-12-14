import * as teamsApi from "@/api/teams"
import { useAuthStore } from "@/stores/auth"

import { defineStore } from "pinia"
import { computed, ref } from "vue"

export const useTeamsStore = defineStore("teams", () => {
  const authStore = useAuthStore()

  const teams = ref([])
  const currentTeam = ref(null)
  const members = ref([])
  const isLoading = ref(false)

  const activeRaidsCount = computed(
    () => teams.value.filter((team) => Boolean(team.activeRaid)).length,
  )

  async function loadTeams() {
    isLoading.value = true

    try {
      teams.value = await teamsApi.fetchTeams(authStore.user?.id)
    } finally {
      isLoading.value = false
    }
  }

  async function loadTeam(teamID, { silent = false } = {}) {
    if (!silent) {
      isLoading.value = true
    }

    try {
      const [team, teamMembers] = await Promise.all([
        teamsApi.fetchTeam(teamID, authStore.user?.id),
        teamsApi.fetchTeamMembers(teamID),
      ])

      currentTeam.value = team
      members.value = teamMembers

      return team
    } finally {
      if (!silent) {
        isLoading.value = false
      }
    }
  }

  async function createTeam({ name, maxClaimedTasks }) {
    const result = await teamsApi.createTeam({ name, maxClaimedTasks })
    await loadTeams()

    return result
  }

  async function updateTeam(teamID, { name, maxClaimedTasks }) {
    await teamsApi.updateTeam(teamID, { name, maxClaimedTasks })

    if (currentTeam.value && Number(currentTeam.value.id) === Number(teamID)) {
      currentTeam.value = { ...currentTeam.value, name, maxClaimedTasks }
    }

    teams.value = teams.value.map((team) =>
      Number(team.id) === Number(teamID) ? { ...team, name, maxClaimedTasks } : team,
    )
  }

  async function joinTeam(inviteCode) {
    await teamsApi.joinTeamByCode(inviteCode)
    await loadTeams()
  }

  async function deleteTeam(teamID) {
    await teamsApi.deleteTeam(teamID)

    teams.value = teams.value.filter((team) => Number(team.id) !== Number(teamID))
    if (currentTeam.value && Number(currentTeam.value.id) === Number(teamID)) {
      currentTeam.value = null
      members.value = []
    }
  }

  return {
    teams,
    currentTeam,
    members,
    isLoading,
    activeRaidsCount,
    loadTeams,
    loadTeam,
    createTeam,
    updateTeam,
    joinTeam,
    deleteTeam,
  }
})
