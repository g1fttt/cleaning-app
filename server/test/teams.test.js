import { constructMakeRequest, runServer, stopServer } from "../helpers/tests.js"
import { Roles } from "../src/constants.js"

import { test, describe, before, after } from "node:test"

describe("Teams", () => {
  let serverInfo
  let makeRequest

  before(async () => {
    serverInfo = await runServer()
    makeRequest = constructMakeRequest(serverInfo.baseURL)

    const login = "podarunok"
    const password = "123abcdef_"

    await makeRequest("/api/auth/register", "POST", { name: "g1fttt", login, password })
    await makeRequest("/api/auth/login", "POST", { login, password })
  })
  after(async () => await stopServer(serverInfo.server))

  test("Create", async (t) => {
    const { res, data } = await makeRequest("/api/teams/create", "POST", { name: "Best team ever" })

    t.assert.strictEqual(res.status, 201)
    t.assert.ok(data)

    t.diagnostic(`Created team invite code: ${data.inviteCode}`)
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
      t.assert.partialDeepStrictEqual(data, [{ id: 1, name: "g1fttt", role: Roles.Admin }])
    })
  })

  test("Delete", async (t) => {
    const { res: deleteRes } = await makeRequest("/api/teams/1/delete", "POST")
    t.assert.strictEqual(deleteRes.status, 200)

    const { data: getData } = await makeRequest("/api/teams/1")
    t.assert.strictEqual(getData, null)
  })
})
