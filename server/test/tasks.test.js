import { TestHelper } from "../helpers/tests.js"
import { Difficulty, TaskStatus } from "../src/constants.js"

import { test, describe, before, after } from "node:test"

describe("Tasks", () => {
  const helper = new TestHelper()
  const testTasks = [
    { title: "Mop the floors", difficulty: Difficulty.Hard },
    { title: "Wipe off dust", difficulty: Difficulty.Easy },
    { title: "Wash dishes", difficulty: Difficulty.Easy },
    { title: "Take out the trash", difficulty: Difficulty.Easy },
  ]

  let firstUser

  before(async () => {
    await helper.runServer()

    firstUser = await helper.registerUser("g1fttt")

    await helper.loginAs(firstUser)
    await helper.createTeam("Best team ever")
  })
  after(async () => await helper.stopServer())

  test("Create", async (t) => {
    for (const task of testTasks) {
      const { res } = await helper.makeRequest("/api/teams/1/tasks/create", "POST", task)

      t.assert.strictEqual(res.status, 201)
    }
  })

  test("Edit and get", async (t) => {
    await t.test("Edit", async (t) => {
      const { res } = await helper.makeRequest("/api/teams/1/tasks/1/edit", "PUT", {
        title: "Mop the floors",
        status: TaskStatus.Open,
        difficulty: Difficulty.Medium,
      })

      t.assert.strictEqual(res.status, 204)
    })

    await t.test("Get one and many", async (t) => {
      await t.test("One", async (t) => {
        const { res, data } = await helper.makeRequest("/api/teams/1/tasks/1")

        t.assert.strictEqual(res.status, 200)
        t.assert.partialDeepStrictEqual(data, {
          createdBy: 1,
          difficulty: Difficulty.Medium,
          status: TaskStatus.Open,
          title: "Mop the floors",
        })
      })

      await t.test("Many", async (t) => {
        const { res, data } = await helper.makeRequest("/api/teams/1/tasks/")

        t.assert.strictEqual(res.status, 200)
        t.assert.partialDeepStrictEqual(data, [
          {
            createdBy: 1,
            difficulty: Difficulty.Medium,
            status: TaskStatus.Open,
            title: "Mop the floors",
          },
          {
            createdBy: 1,
            difficulty: Difficulty.Easy,
            status: TaskStatus.Open,
            title: "Wipe off dust",
          },
        ])
      })
    })
  })

  test("Claim more than `max_claimed_tasks` allows", async (t) => {
    for (let i = 1; i <= testTasks.length; ++i) {
      const { res } = await helper.makeRequest(`/api/teams/1/tasks/${i}/claim`, "POST")

      if (i < testTasks.length) {
        t.assert.strictEqual(res.status, 204)
      } else if (i === testTasks.length) {
        t.assert.strictEqual(res.status, 409)
      }
    }

    await t.test("Unclaim claimed tasks", async () => {
      for (let i = 1; i <= testTasks.length; ++i) {
        await helper.makeRequest(`/api/teams/1/tasks/${i}/unclaim`, "POST")
      }
    })
  })

  test("Claim and complete ", async (t) => {
    const { res: claimRes } = await helper.makeRequest("/api/teams/1/tasks/1/claim", "POST")
    t.assert.strictEqual(claimRes.status, 204)

    const { res: completeRes, data } = await helper.makeRequest(
      "/api/teams/1/tasks/1/complete",
      "POST",
    )
    t.assert.strictEqual(completeRes.status, 200)
    t.assert.deepStrictEqual(data, { damage: 0, isTired: false, raidStatus: null })

    const { data: task } = await helper.makeRequest("/api/teams/1/tasks/1")
    t.assert.strictEqual(task.damage, 0)
  })

  test("Claim, unclaim and try to complete", async (t) => {
    const { res: claimRes } = await helper.makeRequest("/api/teams/1/tasks/2/claim", "POST")
    t.assert.strictEqual(claimRes.status, 204)

    const { res: unclaimRes } = await helper.makeRequest("/api/teams/1/tasks/2/unclaim", "POST")
    t.assert.strictEqual(unclaimRes.status, 204)

    await t.test("Complete unclaimed", async () => {
      const { res: completeRes } = await helper.makeRequest("/api/teams/1/tasks/2/complete", "POST")
      t.assert.strictEqual(completeRes.status, 409)
    })
  })

  test("Delete", async (t) => {
    await t.test("Open task", async (t) => {
      const { res: deleteRes } = await helper.makeRequest("/api/teams/1/tasks/2/delete", "DELETE")
      t.assert.strictEqual(deleteRes.status, 204)

      const { data: getData } = await helper.makeRequest("/api/teams/1/tasks/2")
      t.assert.strictEqual(getData, null)
    })

    await t.test("Completed task returns conflict", async (t) => {
      const { res } = await helper.makeRequest("/api/teams/1/tasks/1/delete", "DELETE")
      t.assert.strictEqual(res.status, 409)
    })

    await t.test("Task from another team is isolated", async (t) => {
      const otherTeam = await helper.createTeam("Second team")
      const { res } = await helper.makeRequest(
        `/api/teams/${otherTeam.id}/tasks/3/delete`,
        "DELETE",
      )
      t.assert.strictEqual(res.status, 404)
    })
  })
})
