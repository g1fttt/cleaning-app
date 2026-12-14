import { RaidStatus, Roles, TaskStatus } from "../constants.js"
import { calcFairShare, calcMaxBossHP } from "../game/damage.js"
import { chooseBoss, getBossByKey } from "../game/bosses.js"
import { DEFAULT_FATIGUE_FACTOR } from "../game/config.js"
import { global } from "../global.js"
import * as auth from "./auth.js"
import * as teams from "./teams.js"

import express from "express"
import zod from "zod"

const CreateRaid = zod.object({
  deadline: zod.iso.datetime().transform((d) => new Date(d).toISOString()),
})

export const router = express.Router({ mergeParams: true })
router.post(
  "/create",
  auth.requireAuth,
  teams.requireTeamMember,
  teams.requireTeamAdmin,
  createRaid,
)
router.get(
  "/preview",
  auth.requireAuth,
  teams.requireTeamMember,
  teams.requireTeamAdmin,
  raidPreview,
)
router.get("/history", auth.requireAuth, teams.requireTeamMember, getRaidHistory)
router.get("/:raidID", auth.requireAuth, teams.requireTeamMember, getRaidDetail)
router.get("/", auth.requireAuth, teams.requireTeamMember, getRaid)

async function createRaid(req, res) {
  const { deadline } = await CreateRaid.parseAsync(req.body)
  if (deadline <= new Date().toISOString()) {
    return res.status(400).send({ message: "Deadline must be in the future" })
  }

  const tasks = global.db.getTasks({ teamID: req.params.teamID, userID: req.user.id })
  const members = global.db.getTeamMembers({ id: req.params.teamID, userID: req.user.id })
  const openTasks = tasks.filter((task) => task.status === TaskStatus.Open)

  if (openTasks.length === 0 || openTasks.length < members.length) {
    return res.status(400).send({ message: "Not enough open tasks to start a raid" })
  }

  const boss = chooseSuitableBoss(tasks, members)
  const id = global.db.addRaid({
    teamID: req.params.teamID,
    bossKey: boss.bossKey,
    maxHP: boss.maxBossHP,
    deadline,
  })

  return res.status(201).send({ id })
}

function raidPreview(req, res) {
  const tasks = global.db.getTasks({ teamID: req.params.teamID, userID: req.user.id })
  const members = global.db.getTeamMembers({ id: req.params.teamID, userID: req.user.id })
  const boss = chooseSuitableBoss(tasks, members)

  return res.status(200).send(boss)
}

function getRaid(req, res) {
  const raid = global.db.getRaid({ teamID: req.params.teamID, userID: req.user.id })
  if (!raid) {
    return res.status(404).send()
  }

  return res.status(200).send(buildRaidDetail(raid, req.params.teamID, req.user.id))
}

function getRaidHistory(req, res) {
  const raids = global.db.getRaidHistory({ teamID: req.params.teamID, userID: req.user.id })

  return res.status(200).send(raids.map(formatRaidSummary))
}

function getRaidDetail(req, res) {
  const raid = global.db.getRaidByID({
    id: req.params.raidID,
    teamID: req.params.teamID,
    userID: req.user.id,
  })
  if (!raid) {
    return res.status(404).send()
  }

  return res.status(200).send(buildRaidDetail(raid, req.params.teamID, req.user.id))
}

function buildRaidDetail(raid, teamID, userID) {
  const members = global.db.getTeamMembers({ id: teamID, userID })
  const rawTimeline = global.db.getRaidTimeline({ raidID: raid.id })
  const fairShare = calcFairShare(raid.maxHP, members.length)

  const timeline = rawTimeline.map((event) => ({
    ...event,
    userRole: event.userRole ?? Roles.Member,
    damage: roundHP(event.damage),
    isTired: event.damage < event.rawPower,
  }))

  const byUser = new Map()
  for (const member of members) {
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

  for (const event of timeline) {
    if (!byUser.has(event.userID)) {
      byUser.set(event.userID, {
        id: event.userID,
        name: event.userName,
        role: event.userRole,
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

  const contributions = Array.from(byUser.values()).sort(
    (a, b) => b.damage - a.damage || b.tasksCount - a.tasksCount,
  )
  const myStats = byUser.get(userID)

  return {
    ...formatRaidSummary(raid),
    fairShare: roundHP(fairShare),
    memberCount: members.length,
    fatigueFactor: myStats?.isTired ? DEFAULT_FATIGUE_FACTOR : 1,
    contributions,
    timeline,
  }
}

function formatRaidSummary(raid) {
  const boss = getBossByKey(raid.bossKey)
  const currentHP =
    raid.status === RaidStatus.Won ? 0 : Math.max(0, roundHP(raid.maxHP - raid.totalDamage))

  return {
    id: raid.id,
    bossKey: raid.bossKey,
    bossName: boss?.name ?? raid.bossKey,
    bossDescription: boss?.description ?? "",
    maxHP: raid.maxHP,
    currentHP,
    tasksCount: raid.tasksCount,
    memberCount: raid.memberCount,
    deadline: raid.deadline,
    status: raid.status,
    startedAt: raid.startedAt,
    finishedAt: raid.finishedAt,
  }
}

function roundHP(value) {
  return Math.round(value * 100) / 100
}

function chooseSuitableBoss(tasks, members) {
  const maxBossHP = calcMaxBossHP(tasks)
  const fairShare = calcFairShare(maxBossHP, members.length)
  const boss = chooseBoss(fairShare)

  return { maxBossHP, bossKey: boss.key, bossName: boss.name, bossDescription: boss.description }
}
