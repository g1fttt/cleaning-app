import { calcFairShare, calcMaxBossHP } from "../game/damage.js"
import { bosses } from "../game/bosses.js"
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

  const boss = chooseSuitableBoss(req.params.teamID, req.user.id)

  global.db.addRaid({
    teamID: req.params.teamID,
    bossKey: boss.bossKey,
    maxHP: boss.maxBossHP,
    deadline,
  })

  return res.status(201).send()
}

function raidPreview(req, res) {
  const boss = chooseSuitableBoss(req.params.teamID, req.user.id)

  return res.status(200).send(boss)
}

function getRaid(req, res) {
  const raid = global.db.getRaid({ teamID: req.params.teamID, userID: req.user.id })
  if (!raid) {
    return res.status(404).send()
  }

  return res.status(200).send(raid)
}

function chooseSuitableBoss(teamID, userID) {
  const tasks = global.db.getTasks({ teamID, userID })
  const members = global.db.getTeamMembers({ id: teamID, userID })

  const maxBossHP = calcMaxBossHP(tasks)
  const fairShare = calcFairShare(maxBossHP, members.length)

  const find = function () {
    for (const [bossFairShare, boss] of Object.entries(bosses)) {
      if (fairShare <= bossFairShare) {
        return boss
      }
    }
    return Object.values(bosses).at(-1)
  }

  const boss = find()

  return { maxBossHP, bossKey: boss.key, bossDescription: boss.description }
}
