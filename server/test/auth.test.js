import { constructMakeRequest, runServer, stopServer } from "../helpers/tests.js"

import { test, describe, before, after } from "node:test"

describe("Auth", () => {
  let serverInfo
  let makeRequest

  before(async () => {
    serverInfo = await runServer()
    makeRequest = constructMakeRequest(serverInfo.baseURL)
  })
  after(async () => await stopServer(serverInfo.server))

  const testUser = { name: "g1fttt", login: "podarunok", password: "123abcdef_" }

  test("Log in as unknown user", async (t) => {
    const { res } = await makeRequest("/api/auth/login", "POST", {
      login: "whoami_huh",
      password: "hello_world",
    })

    // Invalid login or password
    t.assert.strictEqual(res.status, 401)
  })

  test("Register", async (t) => {
    const { res } = await makeRequest("/api/auth/register", "POST", testUser)

    t.assert.strictEqual(res.status, 201)
  })

  test("Log in", async (t) => {
    const { res, data } = await makeRequest("/api/auth/login", "POST", {
      login: testUser.login,
      password: testUser.password,
    })

    t.assert.strictEqual(res.status, 200)
    t.assert.partialDeepStrictEqual(data, {
      id: 1,
      login: testUser.login,
      name: testUser.name,
    })
  })
})
