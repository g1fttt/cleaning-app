import { NameSchema, NonEmptyStringSchema } from "./mod.js"
import * as auth from "./auth.js"

import express from "express"
import zod from "zod"

import crypto from "node:crypto"
import { global } from "../global.js"

const INVITE_CODE_LEN = 8

const CreateRouteSchema = zod.object({
  name: NameSchema,
})

const JoinRouteSchema = zod.object({
  inviteCode: NonEmptyStringSchema.max(INVITE_CODE_LEN).toUpperCase(),
})

export const router = express.Router()
router.post("/create", auth.requireAuth, createTeam)
router.post("/:id/delete", auth.requireAuth, deleteTeam)
router.post("/join", auth.requireAuth, joinTeam)
router.get("{/:id}", auth.requireAuth, getTeam)
router.get("/:id/members", auth.requireAuth, getTeamMembers)

async function createTeam(req, res) {
  const { name } = await CreateRouteSchema.parseAsync(req.body)
  const inviteCode = crypto
    .randomBytes(INVITE_CODE_LEN / 2)
    .toString("hex")
    .toUpperCase()

  global.db.addTeam({ name, inviteCode, userID: req.user.id })

  return res.status(201).send({ inviteCode })
}

function deleteTeam(req, res) {
  const result = global.db.deleteTeam({ id: req.params.id, userID: req.user.id })
  if (result.changes === 0) {
    return res.status(404).send()
  }

  return res.status(200).send()
}

function getTeam(req, res) {
  if (!req.params.id) {
    const userTeams = global.db.getTeams({ userID: req.user.id })

    return res.status(200).send(userTeams)
  }

  const userTeam = global.db.getTeam({ id: req.params.id, userID: req.user.id })
  if (!userTeam) {
    return res.status(404).send()
  }

  return res.status(200).send(userTeam)
}

async function joinTeam(req, res) {
  const { inviteCode } = await JoinRouteSchema.parseAsync(req.body)

  global.db.joinTeamViaInviteCode({ userID: req.user.id, inviteCode })

  return res.status(200).send()
}

function getTeamMembers(req, res) {
  const members = global.db.getTeamMembers({ id: req.params.id, userID: req.user.id })

  return res.status(200).send(members)
}
