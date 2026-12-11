import * as auth from "./api/auth.js"
import * as teams from "./api/teams.js"
import * as tasks from "./api/tasks.js"
import * as raids from "./api/raids.js"
import * as api from "./api/mod.js"

import { MINUTE, formatError } from "./constants.js"
import { global } from "./global.js"

import { SqliteError } from "better-sqlite3"
import zod from "zod"
import cors from "cors"
import cookieParser from "cookie-parser"
import rateLimit from "express-rate-limit"
import express from "express"

export default function createExpressApp() {
  const ex = express()
  ex.use(express.json())
  ex.use(cookieParser())
  ex.use(
    cors({
      origin: process.env.FRONTEND_URL,
      credentials: true,
    }),
  )
  ex.use(
    rateLimit({
      windowMs: MINUTE,
      max: 100,
      standardHeaders: true,
      skip: global.shouldSkipRateLimits,
    }),
  )

  ex.get("/api/me", auth.requireAuth, api.meHandler)
  ex.get("/api/health", api.healthHandler)

  ex.use("/api/auth", auth.router)
  ex.use("/api/teams", teams.router)
  ex.use("/api/teams/:teamID/tasks", tasks.router)
  ex.use("/api/teams/:teamID/raids", raids.router)

  ex.use(errorHandler)

  function errorHandler(err, _req, res, _next) {
    if (err instanceof zod.ZodError) {
      const tree = zod.treeifyError(err)

      return res.status(400).send({
        message: "Failed to parse input",
        data: tree.properties,
      })
    } else if (err instanceof SqliteError) {
      const message = sqliteErrorToMessage(err)
      if (message) {
        return res.status(409).send({ message })
      }
    }

    console.error(err)

    // Unknown error happened
    return res.status(500).send()
  }

  function sqliteErrorToMessage(err) {
    switch (err.code) {
      case "SQLITE_CONSTRAINT_PRIMARYKEY":
      case "SQLITE_CONSTRAINT_UNIQUE":
        return "Already registered/added"
      case "SQLITE_CONSTRAINT_TRIGGER":
        return formatError(err.message)
      default:
        return null
    }
  }

  return ex
}
