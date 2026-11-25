import { global } from "../global.js"
import * as auth from "./auth.js"
import * as teams from "./teams.js"
import { NameSchema, NonEmptyStringSchema } from "./mod.js"

import express from "express"
import zod from "zod"
import { Difficulty } from "../constants.js"

const CreateOrEditRouteSchema = zod.object({
  title: NameSchema,
  difficulty: zod.enum(Object.values(Difficulty)),
  category: NonEmptyStringSchema.optional(),
})

export const router = express.Router({ mergeParams: true })
router.post(
  "/create",
  auth.requireAuth,
  teams.requireTeamMember,
  teams.requireTeamAdmin,
  createTask,
)
router.put(
  "/:taskID/edit",
  auth.requireAuth,
  teams.requireTeamMember,
  teams.requireTeamAdmin,
  editTask,
)
router.get("{/:taskID}", auth.requireAuth, teams.requireTeamMember, getTask)

async function createTask(req, res) {
  const { title, difficulty, category } = await CreateOrEditRouteSchema.parseAsync(req.body)

  global.db.addTask({
    teamID: req.params.teamID,
    title,
    difficulty,
    createdBy: req.user.id,
    category,
  })

  return res.status(201).send()
}

async function editTask(req, res) {
  const { title, difficulty, category } = await CreateOrEditRouteSchema.parseAsync(req.body)

  global.db.editTask({
    id: req.params.taskID,
    teamID: req.params.teamID,
    title,
    difficulty,
    category,
  })

  return res.status(200).send()
}

function getTask(req, res) {
  if (!req.params.taskID) {
    // TODO: !!!
    return res.status(503).send()
  }

  const task = global.db.getTask({ id: req.params.taskID, teamID: req.params.teamID })
  if (!task) {
    return res.status(404).send()
  }

  return res.status(200).send(task)
}
