import { Difficulty, TaskStatus, RaidStatus } from "../src/constants.js"
import { createDatabase } from "../src/database.js"

import { describe, test } from "node:test"

describe("Database", () => {
  const testUser = { name: "g1fttt", login: "podarunok", passwordHash: "123abc" }
  const testTeam = { name: "Household nr. 5", inviteCode: "ABCDEFG" }

  test("Users", (t) => {
    const db = createDatabase(":memory:")

    const userID = db.addUser(testUser)
    t.assert.strictEqual(userID, 1)

    const user = db.findRegisteredUser({ login: testUser.login })
    // NOTE: Skipping `createdAt` field
    t.assert.partialDeepStrictEqual(user, {
      id: userID,
      name: testUser.name,
      passwordHash: testUser.passwordHash,
    })
  })

  test("Teams", (t) => {
    const db = createDatabase(":memory:")

    const userID = db.addUser(testUser)

    const teamID = db.addTeam({ ...testTeam, userID })
    t.assert.strictEqual(teamID, 1)

    const team = db.getTeam({ id: teamID, userID })
    t.assert.partialDeepStrictEqual(team, { ...testTeam, maxClaimedTasks: 3 })
  })

  test("Tasks", (t) => {
    const db = createDatabase(":memory:")

    const userID = db.addUser(testUser)
    const teamID = db.addTeam({ ...testTeam, userID })

    const mopFloorsTask = { title: "Mop floors", difficulty: Difficulty.Medium }
    const mopFloorsTaskID = db.addTask({ ...mopFloorsTask, teamID, createdBy: userID })

    t.assert.strictEqual(mopFloorsTaskID, 1)

    t.test("Get and edit task", (t) => {
      let task = db.getTask({ id: mopFloorsTaskID, teamID })
      t.assert.partialDeepStrictEqual(task, { ...mopFloorsTask, status: TaskStatus.Open })

      db.editTask({
        id: mopFloorsTaskID,
        teamID,
        title: task.title,
        difficulty: Difficulty.Hard,
        category: task.category,
      })

      task = db.getTask({ id: mopFloorsTaskID, teamID })
      t.assert.partialDeepStrictEqual(task, { ...mopFloorsTask, difficulty: Difficulty.Hard })
    })

    t.test("Claim and complete task", (t) => {
      db.claimTask({ id: mopFloorsTaskID, assigneeID: userID, teamID })

      const contributionID = db.completeTask({ id: mopFloorsTaskID, userID })
      t.assert.strictEqual(contributionID, 1)
    })

    t.test("Unclaim and try to complete task", (t) => {
      const washDishesTask = { title: "Wash dishes", difficulty: Difficulty.Easy }
      const washDishesTaskID = db.addTask({ ...washDishesTask, teamID, createdBy: userID })

      t.assert.strictEqual(washDishesTaskID, 2)

      db.claimTask({ id: washDishesTaskID, assigneeID: userID, teamID })
      db.unclaimTask({ id: washDishesTaskID, assigneeID: userID, teamID })

      t.test("Complete unclaimed task", { expectFailure: true }, () => {
        db.completeTask({ id: mopFloorsTaskID, userID })
      })
    })
  })

  test("Raids", (t) => {
    const db = createDatabase(":memory:")

    const userID = db.addUser(testUser)
    const teamID = db.addTeam({ ...testTeam, userID })

    const date = new Date()
    date.setUTCDate(date.getUTCDate() + 1)

    const testRaid = { bossKey: "someRandomBossOk?", deadline: date.toISOString() }

    const raidID = db.addRaid({ ...testRaid, teamID })
    t.assert.strictEqual(raidID, 1)

    const raid = db.getRaid({ id: raidID, teamID })
    t.assert.partialDeepStrictEqual(raid, { ...testRaid, status: RaidStatus.Active })
  })
})
