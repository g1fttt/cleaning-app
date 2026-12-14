import { global } from "../global.js"
import * as auth from "./auth.js"
import * as teams from "./teams.js"
import { NameSchema, NonEmptyStringSchema } from "./mod.js"

import express from "express"
import zod from "zod"
import { Difficulty, TaskStatus } from "../constants.js"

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
router.delete(
  "/:taskID/delete",
  auth.requireAuth,
  teams.requireTeamMember,
  teams.requireTeamAdmin,
  deleteTask,
)
router.put(
  "/:taskID/edit",
  auth.requireAuth,
  teams.requireTeamMember,
  teams.requireTeamAdmin,
  editTask,
)
router.post("/:taskID/claim", auth.requireAuth, teams.requireTeamMember, claimTask)
router.post("/:taskID/unclaim", auth.requireAuth, teams.requireTeamMember, unclaimTask)
router.post("/:taskID/complete", auth.requireAuth, teams.requireTeamMember, completeTask)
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

function deleteTask(req, res) {
  const task = global.db.getTask({
    id: req.params.taskID,
    teamID: req.params.teamID,
    userID: req.user.id,
  })
  if (!task) {
    return res.status(404).send()
  }
  if (task.status === TaskStatus.Done) {
    return res.status(409).send({ message: "Cannot delete a completed task" })
  }

  const result = global.db.deleteTask({ id: req.params.taskID, teamID: req.params.teamID })

  return res.status(result ? 204 : 404).send()
}

async function editTask(req, res) {
  const { title, difficulty, category } = await CreateOrEditRouteSchema.parseAsync(req.body)

  const result = global.db.editTask({
    id: req.params.taskID,
    teamID: req.params.teamID,
    title,
    difficulty,
    category,
  })

  return res.status(result ? 204 : 404).send()
}

function claimTask(req, res) {
  const result = global.db.claimTask({
    id: req.params.taskID,
    assigneeID: req.user.id,
    teamID: req.params.teamID,
  })
  if (!result) {
    return res.status(409).send()
  }

  return res.status(result ? 204 : 404).send()
}

function unclaimTask(req, res) {
  const result = global.db.unclaimTask({
    id: req.params.taskID,
    assigneeID: req.user.id,
    teamID: req.params.teamID,
  })

  return res.status(result ? 204 : 404).send()
}

function completeTask(req, res) {
  const result = global.db.completeTask({
    id: req.params.taskID,
    teamID: req.params.teamID,
    userID: req.user.id,
  })
  if (!result) {
    return res.status(409).send()
  }

  return res.status(result ? 204 : 404).send()
}

function getTask(req, res) {
  if (!req.params.taskID) {
    const tasks = global.db.getTasks({ teamID: req.params.teamID, userID: req.user.id })

    return res.status(200).send(tasks)
  }

  const task = global.db.getTask({
    id: req.params.taskID,
    teamID: req.params.teamID,
    userID: req.user.id,
  })
  if (!task) {
    return res.status(404).send()
  }

  return res.status(200).send(task)
}
