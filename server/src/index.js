import { createDatabase } from "./database.js"

import { SqliteError } from "better-sqlite3"
import express from "express"
import zod from "zod"
import bcrypt from "bcrypt"
import cookieParser from "cookie-parser"

import crypto from "node:crypto"

const isInProduction = process.env.NODE_ENV === "production"

const LoginSchema = zod.string().min(1)
const PasswordSchema = zod.string().min(1).max(32)

const RegisterRouteSchema = zod.object({
  name: zod.string().max(64),
  login: LoginSchema,
  password: PasswordSchema.min(8),
})

const LoginRouteSchema = zod.object({
  login: LoginSchema,
  password: PasswordSchema,
})

const db = createDatabase(isInProduction ? "database.db" : ":memory:")
const app = express()

app.use(express.json())
app.use(cookieParser())

app.get("/api/health", (_req, res) => {
  res.status(200).send({ status: "ok" })
})

app.post("/api/auth/register", async (req, res) => {
  const { name, login, password } = await RegisterRouteSchema.parseAsync(req.body)

  db.addUser({ name, login, passwordHash: await hashPassword(password) })

  res.status(200).send()
})

const sessionCookieName = "session"
const sessionCookieOpts = {
  httpOnly: true,
  sameSite: "lax",
  path: "/",
  secure: isInProduction,
}

function requireAuth(req, res, next) {
  const sessionID = req.cookies[sessionCookieName]
  if (!sessionID) {
    return res.status(401).send({ message: "No active session was found" })
  }

  const user = db.getSessionUser({ sessionID })
  if (!user) {
    return res.status(401).send({ message: "Invalid session" })
  }

  req.user = user

  next()
}

app.get("/api/me", requireAuth, (req, res) => {
  return res.status(200).send(req.user)
})

app.post("/api/auth/login", async (req, res) => {
  const { login, password } = await LoginRouteSchema.parseAsync(req.body)

  const user = db.findRegisteredUser({ login })
  const isPasswordCorrect = await comparePasswordWithHash(password, user?.passwordHash)

  if (!user || !isPasswordCorrect) {
    return res.status(401).send({ message: "Invalid login or password" })
  }

  const session = db.addSession({
    id: crypto.randomBytes(32).toString("base64url"),
    userID: user.id,
  })

  res.cookie(sessionCookieName, session.id, {
    ...sessionCookieOpts,
    maxAge: session.maxAge,
  })

  return res.status(200).send({ id: user.id, name: user.name, login })
})

app.post("/api/auth/logout", async (req, res) => {
  const sessionID = req.cookies[sessionCookieName]
  if (!sessionID) {
    return res.status(204).send()
  }

  db.removeSession({ id: sessionID })
  res.clearCookie(sessionCookieName, sessionCookieOpts)

  return res.status(204).send()
})

function sqliteErrorToMessage(err) {
  switch (err.code) {
    case "SQLITE_CONSTRAINT_UNIQUE":
      return "Already registered/added"
    default:
      return null
  }
}

app.use((err, _req, res, _next) => {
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
})

const port = process.env.PORT ?? 3000

app.listen(port, () => {
  console.log(`Listening on port: ${port}`)
})

async function comparePasswordWithHash(password, hash) {
  if (!password || !hash) {
    return false
  }
  return await bcrypt.compare(password, hash)
}

async function hashPassword(password) {
  return await bcrypt.hash(password, 10)
}
