import { global } from "../global.js"
import { MINUTE } from "../constants.js"
import { NameSchema, NonEmptyStringSchema } from "./mod.js"

import bcrypt from "bcrypt"
import express from "express"
import rateLimit from "express-rate-limit"
import zod from "zod"

import crypto from "node:crypto"

const LoginSchema = NonEmptyStringSchema.max(32).toLowerCase()
const PasswordSchema = NonEmptyStringSchema.max(48)

const RegisterRouteSchema = zod.object({
  name: NameSchema,
  login: LoginSchema,
  password: PasswordSchema.min(8),
})

const LoginRouteSchema = zod.object({
  login: LoginSchema,
  password: PasswordSchema,
})

const authLimiter = rateLimit({
  windowMs: 10 * MINUTE,
  max: 10,
  standardHeaders: true,
  skip: global.shouldSkipRateLimits,
})

export const router = express.Router()
router.post("/register", authLimiter, registerHandler)
router.post("/login", authLimiter, loginHandler)
router.post("/logout", authLimiter, logoutHandler)

async function registerHandler(req, res) {
  const { name, login, password } = await RegisterRouteSchema.parseAsync(req.body)

  global.db.addUser({ name, login, passwordHash: await hashString(password) })

  return res.status(201).send()
}

const sessionCookieName = "session"
const sessionCookieOpts = {
  httpOnly: true,
  sameSite: "lax",
  path: "/",
  secure: global.isInProduction,
}

async function loginHandler(req, res) {
  const { login, password } = await LoginRouteSchema.parseAsync(req.body)

  const user = global.db.findRegisteredUser({ login })
  const isPasswordCorrect = await compareStringWithHash(password, user?.passwordHash)

  if (!user || !isPasswordCorrect) {
    return res.status(401).send({ message: "Invalid login or password" })
  }

  global.db.deleteExpiredSessions()

  const rawToken = crypto.randomBytes(32).toString("hex")
  const idHash = crypto.createHash("sha256").update(rawToken).digest("hex")

  const session = global.db.addSession({ idHash, userID: user.id })

  res.cookie(sessionCookieName, rawToken, {
    ...sessionCookieOpts,
    maxAge: session.maxAge,
  })

  return res.status(200).send({ id: user.id, name: user.name, login })
}

async function logoutHandler(req, res) {
  const idHash = hashToken(req.cookies[sessionCookieName])
  if (!idHash) {
    return res.status(204).send()
  }

  global.db.deleteSession({ idHash })
  res.clearCookie(sessionCookieName, sessionCookieOpts)

  return res.status(204).send()
}

export async function requireAuth(req, res, next) {
  const idHash = hashToken(req.cookies[sessionCookieName])
  if (!idHash) {
    return res.status(401).send({ message: "No active session was found" })
  }

  const user = global.db.getSessionUser({ idHash })
  if (!user) {
    res.clearCookie(sessionCookieName, sessionCookieOpts)

    return res.status(401).send({ message: "Invalid session" })
  }

  req.user = user

  next()
}

function hashToken(token) {
  if (!token) {
    return null
  }
  return crypto.createHash("sha256").update(token).digest("hex")
}

async function compareStringWithHash(str, hash) {
  if (!str || !hash) {
    return false
  }
  return await bcrypt.compare(str, hash)
}

async function hashString(str) {
  return await bcrypt.hash(str, 10)
}
