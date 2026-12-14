import * as raidsApi from "@/api/raids"
import { DifficultyBasePower, RaidStatus } from "@/constants"
import { useAuthStore } from "@/stores/auth"

import { defineStore } from "pinia"
import { computed, ref } from "vue"

export const useRaidsStore = defineStore("raids", () => {
  const authStore = useAuthStore()

  const activeRaid = ref(null)
  const activeTeamID = ref(null)
  const history = ref([])
  const currentRaidDetail = ref(null)
  const pendingResultRaid = ref(null)
  const isLoading = ref(false)

  const currentUserID = computed(() => authStore.user?.id ?? null)

  function getUserContribution(userID) {
    if (!activeRaid.value || userID == null) {
      return null
    }

    return (activeRaid.value.contributions ?? []).find((entry) => entry.id === userID) ?? null
  }

  function isUserTired(userID) {
    return Boolean(getUserContribution(userID)?.isTired)
  }

  function expectedDamage(difficulty) {
    const base = DifficultyBasePower[difficulty] ?? 1
    if (!activeRaid.value || currentUserID.value == null) {
      return base
    }

    const fairShare =
      activeRaid.value.fairShare ??
      activeRaid.value.maxHP / Math.max(1, activeRaid.value.memberCount || 1)
    const rawBefore = getUserContribution(currentUserID.value)?.rawPower ?? 0

    return raidsApi.calcIncrementalDamage(rawBefore, base, fairShare)
  }

  function memberStatsMap() {
    const map = new Map()
    for (const item of activeRaid.value?.contributions ?? []) {
      map.set(item.id, item)
    }

    return map
  }

  async function loadTeamRaids(teamID, { silent = false } = {}) {
    const normalizedTeamID = String(teamID)
    const isSameTeam = activeTeamID.value === normalizedTeamID
    const prevActiveID = isSameTeam ? (activeRaid.value?.id ?? null) : null
    if (!silent) {
      isLoading.value = true
    }

    try {
      const [loadedActive, loadedHistory] = await Promise.all([
        raidsApi.fetchActiveRaid(teamID),
        raidsApi.fetchRaidHistory(teamID),
      ])

      activeTeamID.value = normalizedTeamID
      activeRaid.value = loadedActive
      history.value = loadedHistory

      if (prevActiveID && !loadedActive) {
        const finished = loadedHistory.find((item) => item.id === prevActiveID)
        if (finished) {
          pendingResultRaid.value = finished
        }
      }
    } finally {
      if (!silent) {
        isLoading.value = false
      }
    }
  }

  function loadPreview(teamID) {
    return raidsApi.fetchRaidPreview(teamID)
  }

  async function startRaid(teamID, { deadline }) {
    await raidsApi.createRaid(teamID, { deadline })
    activeRaid.value = await raidsApi.fetchActiveRaid(teamID)

    return activeRaid.value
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

  async function handleTaskCompleted(teamID, completionResult) {
    const prevActiveID = activeRaid.value?.id ?? null
    await loadTeamRaids(teamID)

    if (completionResult?.raidStatus === RaidStatus.Won && !pendingResultRaid.value) {
      const wonRaid =
        (prevActiveID ? history.value.find((item) => item.id === prevActiveID) : null) ??
        history.value[0]
      if (wonRaid) {
        pendingResultRaid.value = wonRaid
      }
    }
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
    handleTaskCompleted,
    dismissResultModal,
  }
})
