import * as raidsApi from "@/api/raids"
import { DifficultyBasePower } from "@/constants"
import { useAuthStore } from "@/stores/auth"

import { defineStore } from "pinia"
import { computed, ref } from "vue"

export const useRaidsStore = defineStore("raids", () => {
  const authStore = useAuthStore()

  const activeRaid = ref(null)
  const history = ref([])
  const currentRaidDetail = ref(null)
  const pendingResultRaid = ref(null)
  const isLoading = ref(false)

  const currentUserID = computed(() => authStore.user?.id ?? null)

  function getUserRawPower(userID) {
    if (!activeRaid.value || userID == null) {
      return 0
    }

    return (activeRaid.value.timeline ?? [])
      .filter((entry) => entry.userID === userID)
      .reduce((sum, entry) => sum + entry.rawPower, 0)
  }

  function isUserTired(userID, memberCount) {
    if (!activeRaid.value || userID == null) {
      return false
    }

    const fairShare =
      activeRaid.value.maxHP / Math.max(1, memberCount || activeRaid.value.memberCount || 1)

    return getUserRawPower(userID) >= fairShare
  }

  function expectedDamage(difficulty, memberCount) {
    const base = DifficultyBasePower[difficulty] ?? 1
    if (!activeRaid.value || currentUserID.value == null) {
      return base
    }

    const fairShare =
      activeRaid.value.maxHP / Math.max(1, memberCount || activeRaid.value.memberCount || 1)
    const rawBefore = getUserRawPower(currentUserID.value)

    return raidsApi.calcIncrementalDamage(rawBefore, base, fairShare)
  }

  function memberStatsMap(members) {
    const stats = raidsApi.summarizeRaidMembers(activeRaid.value, members)
    const map = new Map()
    for (const item of stats) {
      map.set(item.id, item)
    }

    return map
  }

  async function loadTeamRaids(teamID) {
    isLoading.value = true

    try {
      const [{ activeRaid: loadedActive, expiredRaid }, loadedHistory] = await Promise.all([
        raidsApi.fetchActiveRaid(teamID),
        raidsApi.fetchRaidHistory(teamID),
      ])

      activeRaid.value = loadedActive
      history.value = loadedHistory

      if (expiredRaid) {
        pendingResultRaid.value = expiredRaid
      }
    } finally {
      isLoading.value = false
    }
  }

  async function loadPreview(teamID, options) {
    return raidsApi.fetchRaidPreview(teamID, options)
  }

  async function startRaid(teamID, payload) {
    const raid = await raidsApi.createRaid(teamID, payload)
    activeRaid.value = raid

    return raid
  }

  async function loadRaidDetail(teamID, raidID) {
    isLoading.value = true

    try {
      currentRaidDetail.value = await raidsApi.fetchRaidDetail(teamID, raidID)

      return currentRaidDetail.value
    } finally {
      isLoading.value = false
    }
  }

  function recordCompletion(teamID, { user, userRole, task, memberCount }) {
    const result = raidsApi.recordRaidContribution(teamID, {
      user,
      userRole,
      task,
      memberCount,
    })

    activeRaid.value = result.activeRaid
    if (result.finishedRaid) {
      history.value = [
        result.finishedRaid,
        ...history.value.filter((r) => r.id !== result.finishedRaid.id),
      ]
      pendingResultRaid.value = result.finishedRaid
    }

    return result
  }

  function dismissResultModal() {
    pendingResultRaid.value = null
  }

  return {
    activeRaid,
    history,
    currentRaidDetail,
    pendingResultRaid,
    isLoading,
    isUserTired,
    expectedDamage,
    memberStatsMap,
    loadTeamRaids,
    loadPreview,
    startRaid,
    loadRaidDetail,
    recordCompletion,
    dismissResultModal,
  }
})
