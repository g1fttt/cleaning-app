import { TestHelper } from "../helpers/tests.js"
import { DAY, Difficulty, RaidStatus } from "../src/constants.js"
import { chooseBoss } from "../src/game/bosses.js"
import { DEFAULT_FATIGUE_FACTOR } from "../src/game/config.js"

import { test, describe, before, after } from "node:test"
import { setTimeout as delay } from "node:timers/promises"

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

    await t.test("With past deadline", async (t) => {
      const pastDeadline = new Date(Date.now() - DAY).toISOString()
      const { res } = await helper.makeRequest("/api/teams/1/raids/create", "POST", {
        deadline: pastDeadline,
      })

      t.assert.strictEqual(res.status, 400)
    })

    await t.test("As admin", async (t) => {
      const { res, data } = await helper.makeRequest("/api/teams/1/raids/create", "POST", {
        deadline,
      })

      t.assert.strictEqual(res.status, 201)
      t.assert.strictEqual(data.id, 1)
    })

    await t.test("Duplicate active raid returns conflict", async (t) => {
      const { res } = await helper.makeRequest("/api/teams/1/raids/create", "POST", { deadline })

      t.assert.strictEqual(res.status, 409)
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

  test("Combat, win trigger, history, and detail", async (t) => {
    await t.test("First user deals full then fatigued damage", async (t) => {
      await helper.makeRequest("/api/teams/1/tasks/1/claim", "POST")
      const { res: res1, data: hit1 } = await helper.makeRequest(
        "/api/teams/1/tasks/1/complete",
        "POST",
      )
      t.assert.strictEqual(res1.status, 200)
      t.assert.deepStrictEqual(hit1, {
        damage: 4.25,
        isTired: true,
        raidStatus: RaidStatus.Active,
      })

      await helper.makeRequest("/api/teams/1/tasks/2/claim", "POST")
      const { res: res2, data: hit2 } = await helper.makeRequest(
        "/api/teams/1/tasks/2/complete",
        "POST",
      )
      t.assert.strictEqual(res2.status, 200)
      t.assert.deepStrictEqual(hit2, {
        damage: 0.75,
        isTired: true,
        raidStatus: RaidStatus.Active,
      })

      const { data: raid } = await helper.makeRequest("/api/teams/1/raids")
      t.assert.strictEqual(raid.currentHP, 3)
      t.assert.strictEqual(raid.fairShare, 4)
      t.assert.strictEqual(raid.fatigueFactor, DEFAULT_FATIGUE_FACTOR)
      t.assert.strictEqual(raid.timeline.length, 2)
    })

    await t.test("Second user finishes the boss", async (t) => {
      await helper.makeRequest("/api/teams/1/tasks/create", "POST", {
        title: "Clean windows",
        difficulty: Difficulty.Easy,
      })

      await helper.loginAs(secondUser)
      {
        await helper.makeRequest("/api/teams/1/tasks/3/claim", "POST")
        const { data: hit3 } = await helper.makeRequest("/api/teams/1/tasks/3/complete", "POST")
        t.assert.deepStrictEqual(hit3, {
          damage: 2,
          isTired: false,
          raidStatus: RaidStatus.Active,
        })

        await helper.makeRequest("/api/teams/1/tasks/4/claim", "POST")
        const { data: hit4 } = await helper.makeRequest("/api/teams/1/tasks/4/complete", "POST")
        t.assert.deepStrictEqual(hit4, {
          damage: 2,
          isTired: false,
          raidStatus: RaidStatus.Won,
        })
      }
      await helper.loginAs(firstUser)

      const { res: activeRes } = await helper.makeRequest("/api/teams/1/raids")
      t.assert.strictEqual(activeRes.status, 404)
    })

    await t.test("History and detail after win", async (t) => {
      const { res: historyRes, data: history } = await helper.makeRequest(
        "/api/teams/1/raids/history",
      )
      t.assert.strictEqual(historyRes.status, 200)
      t.assert.strictEqual(history.length, 1)
      t.assert.partialDeepStrictEqual(history[0], {
        id: 1,
        status: RaidStatus.Won,
        currentHP: 0,
        tasksCount: 4,
        memberCount: 2,
      })

      const { res: detailRes, data: detail } = await helper.makeRequest("/api/teams/1/raids/1")
      t.assert.strictEqual(detailRes.status, 200)
      t.assert.strictEqual(detail.status, RaidStatus.Won)
      t.assert.strictEqual(detail.currentHP, 0)
      t.assert.strictEqual(detail.timeline.length, 4)
      t.assert.partialDeepStrictEqual(detail.contributions, [
        { name: "g1fttt", tasksCount: 2, damage: 5 },
        { name: "rand0m", tasksCount: 2, damage: 4 },
      ])
    })
  })

  test("Not enough open tasks and lazy deadline", async (t) => {
    await t.test("Cannot start raid with fewer open tasks than members", async (t) => {
      const { res: res0 } = await helper.makeRequest("/api/teams/1/raids/create", "POST", {
        deadline,
      })
      t.assert.strictEqual(res0.status, 400)

      await helper.makeRequest("/api/teams/1/tasks/create", "POST", {
        title: "Vacuum room",
        difficulty: Difficulty.Medium,
      })
      const { res: res1 } = await helper.makeRequest("/api/teams/1/raids/create", "POST", {
        deadline,
      })
      t.assert.strictEqual(res1.status, 400)
    })

    await t.test("Expired raid closes lazily to lost", async (t) => {
      await helper.makeRequest("/api/teams/1/tasks/create", "POST", {
        title: "Sort laundry",
        difficulty: Difficulty.Easy,
      })

      const shortDeadline = new Date(Date.now() + 60).toISOString()
      const { res: createRes, data: created } = await helper.makeRequest(
        "/api/teams/1/raids/create",
        "POST",
        { deadline: shortDeadline },
      )
      t.assert.strictEqual(createRes.status, 201)
      t.assert.strictEqual(created.id, 2)

      await delay(90)

      const { res: activeRes } = await helper.makeRequest("/api/teams/1/raids")
      t.assert.strictEqual(activeRes.status, 404)

      const { data: history } = await helper.makeRequest("/api/teams/1/raids/history")
      t.assert.strictEqual(history.length, 2)
      t.assert.partialDeepStrictEqual(history[0], {
        id: 2,
        status: RaidStatus.Lost,
        finishedAt: shortDeadline,
      })

      // Completing a task after deadline counts outside a raid
      await helper.makeRequest("/api/teams/1/tasks/5/claim", "POST")
      const { data: hit } = await helper.makeRequest("/api/teams/1/tasks/5/complete", "POST")
      t.assert.deepStrictEqual(hit, {
        damage: 0,
        isTired: false,
        raidStatus: null,
      })
    })
  })
})
