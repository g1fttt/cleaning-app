import { TestHelper } from "../helpers/tests.js"

import { test, describe, before, after } from "node:test"

describe("Auth", () => {
  const helper = new TestHelper()
  const testUser = { name: "g1fttt", login: "podarunok", password: "123abcdef_" }

  before(async () => await helper.runServer())
  after(async () => await helper.stopServer())

  test("Log in as unknown user", async (t) => {
    const { res } = await helper.makeRequest("/api/auth/login", "POST", {
      login: "whoami_huh",
      password: "hello_world",
    })

    // Invalid login or password
    t.assert.strictEqual(res.status, 401)
  })

  test("Register", async (t) => {
    const { res } = await helper.makeRequest("/api/auth/register", "POST", testUser)

    t.assert.strictEqual(res.status, 201)
  })

  test("Log in", async (t) => {
    const { res, data } = await helper.makeRequest("/api/auth/login", "POST", {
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
