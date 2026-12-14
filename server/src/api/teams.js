import { MINUTE, Roles } from "../constants.js"
import { getBossByKey } from "../game/bosses.js"
import { global } from "../global.js"
import { NameSchema, NonEmptyStringSchema } from "./mod.js"
import * as auth from "./auth.js"

import express from "express"
import rateLimit from "express-rate-limit"
import zod from "zod"

import crypto from "node:crypto"

const INVITE_CODE_LEN = 8

const joinLimiter = rateLimit({
  windowMs: 10 * MINUTE,
  max: 10,
  standardHeaders: true,
  skip: global.shouldSkipRateLimits,
})

const CreateRouteSchema = zod.object({
  name: NameSchema,
  maxClaimedTasks: zod.number().int().min(1).default(3),
})

const EditRouteSchema = zod.object({
  name: NameSchema,
  maxClaimedTasks: zod.number().int().min(1),
})

const JoinRouteSchema = zod.object({
  inviteCode: NonEmptyStringSchema.max(INVITE_CODE_LEN).toUpperCase(),
})

export const router = express.Router()
router.post("/create", auth.requireAuth, createTeam)
router.put("/:teamID/edit", auth.requireAuth, requireTeamMember, requireTeamAdmin, editTeam)
router.delete("/:teamID/delete", auth.requireAuth, deleteTeam)
router.post("/join", auth.requireAuth, joinLimiter, joinTeam)
router.get("{/:teamID}", auth.requireAuth, getTeam)
router.get("/:teamID/members", auth.requireAuth, getTeamMembers)

async function createTeam(req, res) {
  const { name, maxClaimedTasks } = await CreateRouteSchema.parseAsync(req.body)
  const inviteCode = crypto
    .randomBytes(INVITE_CODE_LEN / 2)
    .toString("hex")
    .toUpperCase()

  const id = global.db.addTeam({ name, inviteCode, maxClaimedTasks, userID: req.user.id })

  return res.status(201).send({ id, inviteCode })
}

async function editTeam(req, res) {
  const { name, maxClaimedTasks } = await EditRouteSchema.parseAsync(req.body)

  const result = global.db.editTeam({ id: req.params.teamID, name, maxClaimedTasks })

  return res.status(result ? 204 : 404).send()
}

function deleteTeam(req, res) {
  const result = global.db.deleteTeam({ id: req.params.teamID, userID: req.user.id })

  return res.status(result ? 204 : 404).send()
}

function getTeam(req, res) {
  if (!req.params.teamID) {
    const userTeams = global.db.getTeams({ userID: req.user.id })

    return res.status(200).send(userTeams.map(formatTeamSummary))
  }

  const userTeam = global.db.getTeam({ id: req.params.teamID, userID: req.user.id })
  if (!userTeam) {
    return res.status(404).send()
  }

  return res.status(200).send(formatTeamSummary(userTeam))
}

function formatTeamSummary(team) {
  let activeRaid = null
  if (team.raidID !== null) {
    const boss = getBossByKey(team.raidBossKey)
    activeRaid = {
      id: team.raidID,
      bossKey: team.raidBossKey,
      bossName: boss?.name ?? team.raidBossKey,
      bossDescription: boss?.description ?? "",
      maxHP: team.raidMaxHP,
      currentHP: Math.max(0, roundHP(team.raidMaxHP - team.raidTotalDamage)),
      deadline: team.raidDeadline,
      status: team.raidStatus,
      startedAt: team.raidStartedAt,
      finishedAt: team.raidFinishedAt,
    }
  }

  return {
    id: team.id,
    name: team.name,
    inviteCode: team.inviteCode,
    maxClaimedTasks: team.maxClaimedTasks,
    role: team.role,
    memberCount: team.memberCount,
    myClaimedCount: team.myClaimedCount,
    openTasksCount: team.openTasksCount,
    activeRaid,
  }
}

function roundHP(value) {
  return Math.round(value * 100) / 100
}

async function joinTeam(req, res) {
  const { inviteCode } = await JoinRouteSchema.parseAsync(req.body)

  const joinedTeam = global.db.joinTeamByInviteCode({ userID: req.user.id, inviteCode })
  if (!joinedTeam) {
    return res.status(404).send()
  }

  return res.status(204).send()
}

function getTeamMembers(req, res) {
  const members = global.db.getTeamMembers({ id: req.params.teamID, userID: req.user.id })

  return res.status(200).send(members)
}

export async function requireTeamMember(req, res, next) {
  const userID = req.user?.id
  if (typeof userID !== "number") {
    return res.status(500).send()
  }

  const member = global.db.getTeamMember({
    id: req.params.teamID,
    requestUserID: userID,
    targetUserID: userID,
  })

  if (!member) {
    return res.status(404).send()
  }

  req.member = member

  next()
}

export async function requireTeamAdmin(req, res, next) {
  if (!req?.member) {
    return res.status(500).send()
  }

  if (req.member.role !== Roles.Admin) {
    return res.status(403).send({ message: "Admin rights required" })
  }

  next()
}
