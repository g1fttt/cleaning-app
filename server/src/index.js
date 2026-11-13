import * as auth from "./api/auth.js"
import * as api from "./api/mod.js"

import { SqliteError } from "better-sqlite3"

import zod from "zod"
import cookieParser from "cookie-parser"
import rateLimit from "express-rate-limit"
import express from "express"

const app = createExpressWithApiLimiter({
  windowMs: 60 * 1000,
  max: 100,
  standardHeaders: true,
})

app.get("/api/me", auth.requireAuth, api.meHandler)
app.get("/api/health", api.healthHandler)

const authLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  standardHeaders: true,
})

app.post("/api/auth/register", authLimiter, auth.registerHandler)
app.post("/api/auth/login", authLimiter, auth.loginHandler)
app.post("/api/auth/logout", authLimiter, auth.logoutHandler)

app.use(errorHandler)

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

const port = process.env.PORT ?? 3000

app.listen(port, () => {
  console.log(`Listening on port: ${port}`)
})

function sqliteErrorToMessage(err) {
  switch (err.code) {
    case "SQLITE_CONSTRAINT_UNIQUE":
      return "Already registered/added"
    default:
      return null
  }
}

function createExpressWithApiLimiter(apiLimiter) {
  const ex = express()

  ex.use(express.json())
  ex.use(cookieParser())
  ex.use(rateLimit(apiLimiter))

  return ex
}
