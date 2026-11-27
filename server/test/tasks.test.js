import { constructMakeRequest, runServer, stopServer } from "../helpers/tests.js"
import { Difficulty, TaskStatus } from "../src/constants.js"

import { test, describe, before, after } from "node:test"

describe("Tasks", () => {
  let serverInfo
  let makeRequest

  before(async () => {
    serverInfo = await runServer()
    makeRequest = constructMakeRequest(serverInfo.baseURL)

    const user = { name: "polzovatel", login: "whoami_huh", password: "hello_world" }

    await makeRequest("/api/auth/register", "POST", user)
    await makeRequest("/api/auth/login", "POST", { login: user.login, password: user.password })

    await makeRequest("/api/teams/create", "POST", {
      name: "Best team ever",
    })
  })
  after(async () => await stopServer(serverInfo.server))

  test("Create", async (t) => {
    const tasks = [
      { title: "Mop the floors", difficulty: Difficulty.Hard },
      { title: "Wipe off dust", difficulty: Difficulty.Easy },
      // NOTE: omitting optional `category`
    ]

    for (const task of tasks) {
      const { res } = await makeRequest("/api/teams/1/tasks/create", "POST", task)

      t.assert.strictEqual(res.status, 201)
    }
  })

  test("Edit and get", async (t) => {
    await t.test("Edit", async (t) => {
      const { res } = await makeRequest("/api/teams/1/tasks/1/edit", "PUT", {
        title: "Mop the floors",
        status: TaskStatus.Open,
        difficulty: Difficulty.Medium,
      })

      t.assert.strictEqual(res.status, 200)
    })

    await t.test("Get one and many", async (t) => {
      await t.test("One", async (t) => {
        const { res, data } = await makeRequest("/api/teams/1/tasks/1")

        t.assert.strictEqual(res.status, 200)
        t.assert.partialDeepStrictEqual(data, {
          createdBy: 1,
          difficulty: Difficulty.Medium,
          status: TaskStatus.Open,
          title: "Mop the floors",
        })
      })

      await t.test("Many", async (t) => {
        const { res, data } = await makeRequest("/api/teams/1/tasks/")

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

  test("Delete", async (t) => {
    const { res: deleteRes } = await makeRequest("/api/teams/1/tasks/1/delete", "DELETE")
    t.assert.strictEqual(deleteRes.status, 200)

    const { data: getData } = await makeRequest("/api/teams/1/tasks/1")
    t.assert.strictEqual(getData, null)
  })
})
