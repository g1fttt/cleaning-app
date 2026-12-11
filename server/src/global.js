import { createDatabase } from "./database.js"

const isInProduction = process.env.NODE_ENV === "production"

export const global = {
  db: createDatabase(isInProduction ? "database.db" : ":memory:"),
  isInProduction,
  shouldSkipRateLimits: (_req, _res) => !isInProduction,
}
