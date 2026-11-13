import { global } from "../app.js"
import { MINUTE } from "../constants.js"

import bcrypt from "bcrypt"
import express from "express"
import rateLimit from "express-rate-limit"
import zod from "zod"

import crypto from "node:crypto"

const NonEmptyString = zod.string().trim().min(1)
const LoginSchema = NonEmptyString.max(32).toLowerCase()
const PasswordSchema = NonEmptyString.max(48)

const RegisterRouteSchema = zod.object({
  name: NonEmptyString.max(64),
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
})

export const router = express.Router()
router.post("/register", authLimiter, registerHandler)
router.post("/login", authLimiter, loginHandler)
router.post("/logout", authLimiter, logoutHandler)

async function registerHandler(req, res) {
  const { name, login, password } = await RegisterRouteSchema.parseAsync(req.body)

  global.db.addUser({ name, login, passwordHash: await hashPassword(password) })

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
  const isPasswordCorrect = await comparePasswordWithHash(password, user?.passwordHash)

  if (!user || !isPasswordCorrect) {
    return res.status(401).send({ message: "Invalid login or password" })
  }

  global.db.removeExpiredSessions()

  const session = global.db.addSession({
    id: crypto.randomBytes(32).toString("base64url"),
    userID: user.id,
  })

  res.cookie(sessionCookieName, session.id, {
    ...sessionCookieOpts,
    maxAge: session.maxAge,
  })

  return res.status(200).send({ id: user.id, name: user.name, login })
}

export async function logoutHandler(req, res) {
  const sessionID = req.cookies[sessionCookieName]
  if (!sessionID) {
    return res.status(204).send()
  }

  global.db.removeSession({ id: sessionID })
  res.clearCookie(sessionCookieName, sessionCookieOpts)

  return res.status(204).send()
}

async function comparePasswordWithHash(password, hash) {
  if (!password || !hash) {
    return false
  }
  return await bcrypt.compare(password, hash)
}

async function hashPassword(password) {
  return await bcrypt.hash(password, 10)
}

export async function requireAuth(req, res, next) {
  const sessionID = req.cookies[sessionCookieName]
  if (!sessionID) {
    return res.status(401).send({ message: "No active session was found" })
  }

  const user = global.db.getSessionUser({ sessionID })
  if (!user) {
    res.clearCookie(sessionCookieName, sessionCookieOpts)

    return res.status(401).send({ message: "Invalid session" })
  }

  req.user = user

  next()
}
