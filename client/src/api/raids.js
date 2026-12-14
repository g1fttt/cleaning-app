import { apiRequest } from "./http"

const FATIGUE_FACTOR = 0.25

function roundHP(value) {
  return Math.round(value * 100) / 100
}

function effectivePower(rawPower, fairShare) {
  if (fairShare <= 0 || rawPower <= fairShare) {
    return rawPower
  }

  return fairShare + (rawPower - fairShare) * FATIGUE_FACTOR
}

export function calcIncrementalDamage(rawBefore, taskPower, fairShare) {
  const before = effectivePower(rawBefore, fairShare)
  const after = effectivePower(rawBefore + taskPower, fairShare)

  return roundHP(Math.max(0, after - before))
}

export function fetchRaidPreview(teamID) {
  return apiRequest(`/teams/${teamID}/raids/preview`)
}

export function createRaid(teamID, { deadline }) {
  return apiRequest(`/teams/${teamID}/raids/create`, {
    method: "POST",
    body: { deadline },
  })
}

export async function fetchActiveRaid(teamID) {
  try {
    return await apiRequest(`/teams/${teamID}/raids`)
  } catch (error) {
    if (error?.status === 404) {
      return null
    }

    throw error
  }
}

export function fetchRaidHistory(teamID) {
  return apiRequest(`/teams/${teamID}/raids/history`)
}

export async function fetchRaidDetail(teamID, raidID) {
  try {
    return await apiRequest(`/teams/${teamID}/raids/${raidID}`)
  } catch (error) {
    if (error?.status === 404) {
      return null
    }

    throw error
  }
}
