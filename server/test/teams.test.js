import { constructMakeRequest, runServer, stopServer } from "../helpers/tests.js"
import { Roles } from "../src/constants.js"

import { test, describe, before, after } from "node:test"

describe("Teams", () => {
  const firstUser = { name: "g1fttt", login: "podarunok", password: "123abcdef_" }
  const secondUser = {
    name: "rand0m",
    login: "random",
    password: "what_kind_of_password_do_you_want",
  }

  let serverInfo
  let makeRequest

  async function loginAs(user) {
    return await makeRequest("/api/auth/login", "POST", {
      login: user.login,
      password: user.password,
    })
  }

  before(async () => {
    serverInfo = await runServer()
    makeRequest = constructMakeRequest(serverInfo.baseURL)

    await makeRequest("/api/auth/register", "POST", firstUser)
    await makeRequest("/api/auth/register", "POST", secondUser)

    await loginAs(firstUser)
  })
  after(async () => await stopServer(serverInfo.server))

  test("Create and join", async (t) => {
    let inviteCode

    await t.test("Create", async (t) => {
      const { res, data } = await makeRequest("/api/teams/create", "POST", {
        name: "Best team ever",
      })

      t.assert.strictEqual(res.status, 201)
      t.assert.ok(data)

      t.diagnostic(`Created team invite code: ${data.inviteCode}`)

      inviteCode = data.inviteCode
    })

    await t.test("Join", async (t) => {
      t.diagnostic(`Trying to join team with invite code: ${inviteCode}`)

      await loginAs(secondUser)
      {
        const { res } = await makeRequest("/api/teams/join", "POST", { inviteCode })

        t.assert.strictEqual(res.status, 200)
      }
      await loginAs(firstUser)
    })
  })

  test("Team and members", async (t) => {
    await t.test("Get team", async (t) => {
      const { res, data } = await makeRequest("/api/teams")

      t.assert.strictEqual(res.status, 200)
      t.assert.partialDeepStrictEqual(data, [{ id: 1, name: "Best team ever" }])
    })

    await t.test("Get members", async (t) => {
      const { res, data } = await makeRequest("/api/teams/1/members")

      t.assert.strictEqual(res.status, 200)
      t.assert.partialDeepStrictEqual(data, [
        { id: 1, name: "g1fttt", role: Roles.Admin },
        { id: 2, name: "rand0m", role: Roles.Member },
      ])
    })
  })

  test("Delete", async (t) => {
    const { res: deleteRes } = await makeRequest("/api/teams/1/delete", "DELETE")
    t.assert.strictEqual(deleteRes.status, 200)

    const { data: getData } = await makeRequest("/api/teams/1")
    t.assert.strictEqual(getData, null)
  })
})
