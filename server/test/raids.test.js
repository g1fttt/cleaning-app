import { TestHelper } from "../helpers/tests.js"
import { DAY, Difficulty, RaidStatus } from "../src/constants.js"
import { chooseBoss } from "../src/game/bosses.js"

import { test, describe, before, after } from "node:test"

describe("Raids", () => {
  const helper = new TestHelper()
  const testTasks = [
    { title: "Mop the floors", difficulty: Difficulty.Hard },
    { title: "Wipe off dust", difficulty: Difficulty.Medium },
    { title: "Wash dishes", difficulty: Difficulty.Easy },
  ]
  const deadline = new Date(Date.now() + 3 * DAY).toISOString()

  let firstUser
  let secondUser
  let outsiderUser

  before(async () => {
    await helper.runServer()

    firstUser = await helper.registerUser("g1fttt")
    secondUser = await helper.registerUser("rand0m")
    outsiderUser = await helper.registerUser("stranger")

    await helper.loginAs(firstUser)
    const { inviteCode } = await helper.createTeam("Best team ever")

    await helper.loginAs(secondUser)
    await helper.joinTeam(inviteCode)

    await helper.loginAs(firstUser)
    for (const task of testTasks) {
      await helper.makeRequest("/api/teams/1/tasks/create", "POST", task)
    }
  })
  after(async () => await helper.stopServer())

  test("Get when no raid exists", async (t) => {
    const { res } = await helper.makeRequest("/api/teams/1/raids")

    t.assert.strictEqual(res.status, 404)
  })

  test("Preview", async (t) => {
    const expectedBoss = chooseBoss(4)

    await t.test("As admin", async (t) => {
      const { res, data } = await helper.makeRequest("/api/teams/1/raids/preview")

      t.assert.strictEqual(res.status, 200)
      t.assert.partialDeepStrictEqual(data, {
        maxBossHP: 8,
        bossKey: expectedBoss.key,
        bossName: expectedBoss.name,
        bossDescription: expectedBoss.description,
      })
    })

    await t.test("As member", async (t) => {
      await helper.loginAs(secondUser)
      {
        const { res } = await helper.makeRequest("/api/teams/1/raids/preview")

        t.assert.strictEqual(res.status, 403)
      }
      await helper.loginAs(firstUser)
    })
  })

  test("Create", async (t) => {
    await t.test("As member", async (t) => {
      await helper.loginAs(secondUser)
      {
        const { res } = await helper.makeRequest("/api/teams/1/raids/create", "POST", { deadline })

        t.assert.strictEqual(res.status, 403)
      }
      await helper.loginAs(firstUser)
    })

    await t.test("With invalid deadline", async (t) => {
      const { res } = await helper.makeRequest("/api/teams/1/raids/create", "POST", {
        deadline: "tomorrow",
      })

      t.assert.strictEqual(res.status, 400)
    })

    await t.test("As admin", async (t) => {
      const { res } = await helper.makeRequest("/api/teams/1/raids/create", "POST", { deadline })

      t.assert.strictEqual(res.status, 201)
    })
  })

  test("Get", async (t) => {
    const expectedBoss = chooseBoss(4)
    const expectedRaid = {
      id: 1,
      bossKey: expectedBoss.key,
      maxHP: 8,
      deadline,
      status: RaidStatus.Active,
      finishedAt: null,
    }

    await t.test("As admin", async (t) => {
      const { res, data } = await helper.makeRequest("/api/teams/1/raids")

      t.assert.strictEqual(res.status, 200)
      t.assert.partialDeepStrictEqual(data, expectedRaid)
      t.assert.ok(data.startedAt)
    })

    await t.test("As member", async (t) => {
      await helper.loginAs(secondUser)
      {
        const { res, data } = await helper.makeRequest("/api/teams/1/raids")

        t.assert.strictEqual(res.status, 200)
        t.assert.partialDeepStrictEqual(data, expectedRaid)
      }
      await helper.loginAs(firstUser)
    })

    await t.test("As non-member", async (t) => {
      await helper.loginAs(outsiderUser)
      {
        const { res } = await helper.makeRequest("/api/teams/1/raids")

        t.assert.strictEqual(res.status, 404)
      }
      await helper.loginAs(firstUser)
    })
  })
})
