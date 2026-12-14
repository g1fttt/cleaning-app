export const Roles = Object.freeze({
  Admin: "admin",
  Member: "member",
})

export const Difficulty = Object.freeze({
  Trivial: "trivial",
  Easy: "easy",
  Medium: "medium",
  Hard: "hard",
})

export const DifficultyOrder = Object.freeze([
  Difficulty.Trivial,
  Difficulty.Easy,
  Difficulty.Medium,
  Difficulty.Hard,
])

export const DifficultyBasePower = Object.freeze({
  [Difficulty.Trivial]: 1,
  [Difficulty.Easy]: 2,
  [Difficulty.Medium]: 3,
  [Difficulty.Hard]: 5,
})

export const TaskStatus = Object.freeze({
  Open: "open",
  Claimed: "claimed",
  Done: "done",
})

export const RaidStatus = Object.freeze({
  Active: "active",
  Won: "won",
  Lost: "lost",
})

export const DeadlinePresets = Object.freeze([
  { key: "24h", label: "24H", hours: 24 },
  { key: "3d", label: "3 DAYS", hours: 72 },
  { key: "5d", label: "5 DAYS", hours: 120 },
  { key: "7d", label: "1 WEEK", hours: 168 },
])
