import { apiRequest } from "./http"
import { BOSS_CATALOG } from "@/bosses"
import { DifficultyBasePower, RaidStatus } from "@/constants"

const RAIDS_STORAGE_KEY = "cleaning_app_raids_v1"
const BOSS_HP_FACTOR = 0.8
const FATIGUE_FACTOR = 0.25

function readRaidStore() {
  try {
    return JSON.parse(localStorage.getItem(RAIDS_STORAGE_KEY) || "{}")
  } catch {
    return {}
  }
}

function writeRaidStore(store) {
  localStorage.setItem(RAIDS_STORAGE_KEY, JSON.stringify(store))
}

function getTeamBucket(store, teamID) {
  const key = String(teamID)
  if (!store[key]) {
    store[key] = { activeRaid: null, history: [] }
  }

  return store[key]
}

function roundHP(value) {
  return Math.round(value * 10) / 10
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

function pickLocalBoss(fairShare) {
  if (fairShare <= 4) {
    return { key: "kitchen_slime", ...BOSS_CATALOG.kitchen_slime }
  }
  if (fairShare <= 8) {
    return { key: "dust_golem", ...BOSS_CATALOG.dust_golem }
  }
  if (fairShare <= 14) {
    return { key: "clutter_beast", ...BOSS_CATALOG.clutter_beast }
  }

  return { key: "laundry_hydra", ...BOSS_CATALOG.laundry_hydra }
}

function computeLocalPreview(openTasks, memberCount) {
  const totalPower = openTasks.reduce(
    (sum, task) => sum + (DifficultyBasePower[task.difficulty] ?? 1),
    0,
  )
  const maxBossHP = Math.max(1, Math.round(totalPower * BOSS_HP_FACTOR))
  const fairShare = maxBossHP / Math.max(1, memberCount)
  const boss = pickLocalBoss(fairShare)

  return {
    maxBossHP,
    bossKey: boss.key,
    bossDescription: boss.description,
  }
}

export function summarizeRaidMembers(raid, teamMembers = []) {
  const byUser = new Map()

  for (const member of teamMembers) {
    byUser.set(member.id, {
      id: member.id,
      name: member.name,
      role: member.role,
      tasksCount: 0,
      rawPower: 0,
      damage: 0,
      isTired: false,
    })
  }

  const events = raid?.timeline ?? []
  const fairShare = raid ? raid.maxHP / Math.max(1, raid.memberCount || teamMembers.length || 1) : 0

  for (const event of events) {
    if (!byUser.has(event.userID)) {
      byUser.set(event.userID, {
        id: event.userID,
        name: event.userName,
        role: event.userRole || "member",
        tasksCount: 0,
        rawPower: 0,
        damage: 0,
        isTired: false,
      })
    }

    const entry = byUser.get(event.userID)
    entry.tasksCount += 1
    entry.rawPower += event.rawPower
    entry.damage = roundHP(entry.damage + event.damage)
    entry.isTired = fairShare > 0 && entry.rawPower >= fairShare
  }

  return Array.from(byUser.values())
}

function resolveExpiredLocalRaid(store, teamID) {
  const bucket = getTeamBucket(store, teamID)
  const raid = bucket.activeRaid
  if (!raid) {
    return null
  }

  if (Date.now() <= new Date(raid.deadline).getTime()) {
    return null
  }

  const finished = {
    ...raid,
    status: RaidStatus.Lost,
    finishedAt: raid.deadline,
  }
  bucket.activeRaid = null
  bucket.history = [finished, ...bucket.history]
  writeRaidStore(store)

  return finished
}

export async function fetchRaidPreview(teamID, { openTasks = [], memberCount = 1 } = {}) {
  try {
    return await apiRequest(`/teams/${teamID}/raids/preview`)
  } catch (error) {
    if (error?.status === 404) {
      return computeLocalPreview(openTasks, memberCount)
    }

    throw error
  }
}

export async function createRaid(teamID, { deadline, preview, memberCount = 1 }) {
  try {
    await apiRequest(`/teams/${teamID}/raids/create`, {
      method: "POST",
      body: { deadline },
    })
  } catch (error) {
    if (error?.status !== 404) {
      throw error
    }
  }

  const store = readRaidStore()
  const bucket = getTeamBucket(store, teamID)
  const raid = {
    id: Date.now(),
    bossKey: preview.bossKey,
    bossDescription: preview.bossDescription,
    maxHP: preview.maxBossHP,
    currentHP: preview.maxBossHP,
    deadline,
    status: RaidStatus.Active,
    startedAt: new Date().toISOString(),
    finishedAt: null,
    memberCount: Math.max(1, memberCount),
    timeline: [],
  }

  bucket.activeRaid = raid
  writeRaidStore(store)

  return raid
}

export async function fetchActiveRaid(teamID) {
  const store = readRaidStore()
  const expiredRaid = resolveExpiredLocalRaid(store, teamID)
  const localActive = getTeamBucket(store, teamID).activeRaid

  try {
    const serverRaid = await apiRequest(`/teams/${teamID}/raids`)
    if (!serverRaid) {
      return { activeRaid: localActive, expiredRaid }
    }

    const activeRaid = {
      ...serverRaid,
      currentHP: serverRaid.currentHP ?? localActive?.currentHP ?? serverRaid.maxHP,
      timeline: serverRaid.timeline ?? localActive?.timeline ?? [],
      memberCount: serverRaid.memberCount ?? localActive?.memberCount ?? 1,
    }

    return { activeRaid, expiredRaid }
  } catch {
    return { activeRaid: localActive, expiredRaid }
  }
}

export async function fetchRaidHistory(teamID) {
  const store = readRaidStore()
  resolveExpiredLocalRaid(store, teamID)
  const localHistory = getTeamBucket(store, teamID).history

  try {
    const history = await apiRequest(`/teams/${teamID}/raids/history`)

    return Array.isArray(history) ? history : localHistory
  } catch {
    return localHistory
  }
}

export async function fetchRaidDetail(teamID, raidID) {
  try {
    return await apiRequest(`/teams/${teamID}/raids/${raidID}`)
  } catch {
    const store = readRaidStore()
    const bucket = getTeamBucket(store, teamID)
    const numericID = Number(raidID)

    if (bucket.activeRaid && Number(bucket.activeRaid.id) === numericID) {
      return bucket.activeRaid
    }

    return bucket.history.find((item) => Number(item.id) === numericID) || null
  }
}

export function recordRaidContribution(teamID, { user, userRole, task, memberCount }) {
  const store = readRaidStore()
  const expiredRaid = resolveExpiredLocalRaid(store, teamID)
  const bucket = getTeamBucket(store, teamID)
  const raid = bucket.activeRaid

  if (!raid) {
    return { activeRaid: null, finishedRaid: expiredRaid, damage: null }
  }

  const effectiveMembers = Math.max(1, memberCount || raid.memberCount || 1)
  const fairShare = raid.maxHP / effectiveMembers
  const rawBefore = (raid.timeline ?? [])
    .filter((entry) => entry.userID === user.id)
    .reduce((sum, entry) => sum + entry.rawPower, 0)

  const rawPower = DifficultyBasePower[task.difficulty] ?? 1
  const damage = calcIncrementalDamage(rawBefore, rawPower, fairShare)
  const nextHP = roundHP(Math.max(0, raid.currentHP - damage))

  const event = {
    id: Date.now(),
    taskID: task.id,
    taskTitle: task.title,
    difficulty: task.difficulty,
    userID: user.id,
    userName: user.name,
    userRole,
    rawPower,
    damage,
    isTired: damage < rawPower,
    createdAt: new Date().toISOString(),
  }

  raid.timeline = [event, ...(raid.timeline ?? [])]
  raid.currentHP = nextHP
  raid.memberCount = effectiveMembers

  let finishedRaid = null
  if (nextHP <= 0) {
    finishedRaid = {
      ...raid,
      currentHP: 0,
      status: RaidStatus.Won,
      finishedAt: event.createdAt,
    }
    bucket.activeRaid = null
    bucket.history = [finishedRaid, ...bucket.history]
  }

  writeRaidStore(store)

  return {
    activeRaid: bucket.activeRaid,
    finishedRaid,
    damage,
  }
}
