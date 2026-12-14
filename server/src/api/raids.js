import { TaskStatus } from "../constants.js"
import { calcFairShare, calcMaxBossHP } from "../game/damage.js"
import { chooseBoss } from "../game/bosses.js"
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

  return res.status(200).send(raid)
}

function chooseSuitableBoss(tasks, members) {
  const maxBossHP = calcMaxBossHP(tasks)
  const fairShare = calcFairShare(maxBossHP, members.length)
  const boss = chooseBoss(fairShare)

  return { maxBossHP, bossKey: boss.key, bossName: boss.name, bossDescription: boss.description }
}
