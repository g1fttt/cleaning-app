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

export const MILLISECOND = 1
export const SECOND = 1000 * MILLISECOND
export const MINUTE = 60 * SECOND
export const HOUR = 60 * MINUTE
export const DAY = 24 * HOUR

export const ErrorKind = Object.freeze({
  TaskUnclaimed: "TASK_UNCLAIMED",
  TaskLimitReached: "TASK_LIMIT_REACHED",
})

export function formatError(errorKind) {
  const formattedErrors = {
    [ErrorKind.TaskUnclaimed]: "Unable to complete task because it was not claimed",
    [ErrorKind.TaskLimitReached]: "Unable to take more tasks due to reached limit",
  }

  return formattedErrors[errorKind]
}
