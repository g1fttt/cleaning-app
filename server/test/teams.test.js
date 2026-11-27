import { TestHelper } from "../helpers/tests.js"
import { Roles } from "../src/constants.js"

import { test, describe, before, after } from "node:test"

describe("Teams", () => {
  const helper = new TestHelper()

  let firstUser
  let secondUser

  before(async () => {
    await helper.runServer()

    firstUser = await helper.registerUser("g1fttt")
    secondUser = await helper.registerUser("rand0m")

    await helper.loginAs(firstUser)
  })
  after(async () => await helper.stopServer())

  test("Create and join", async (t) => {
    let inviteCode

    await t.test("Create", async (t) => {
      const { res, data } = await helper.makeRequest("/api/teams/create", "POST", {
        name: "Best team ever",
      })

      t.assert.strictEqual(res.status, 201)
      t.assert.ok(data)

      t.diagnostic(`Created team invite code: ${data.inviteCode}`)

      inviteCode = data.inviteCode
    })

    await t.test("Join", async (t) => {
      t.diagnostic(`Trying to join team with invite code: ${inviteCode}`)

      await helper.loginAs(secondUser)
      {
        const { res } = await helper.makeRequest("/api/teams/join", "POST", { inviteCode })

        t.assert.strictEqual(res.status, 204)
      }
      await helper.loginAs(firstUser)
    })
  })

  test("Team and members", async (t) => {
    await t.test("Get team", async (t) => {
      const { res, data } = await helper.makeRequest("/api/teams")

      t.assert.strictEqual(res.status, 200)
      t.assert.partialDeepStrictEqual(data, [{ id: 1, name: "Best team ever" }])
    })

    await t.test("Get members", async (t) => {
      const { res, data } = await helper.makeRequest("/api/teams/1/members")

      t.assert.strictEqual(res.status, 200)
      t.assert.partialDeepStrictEqual(data, [
        { id: 1, name: "g1fttt", role: Roles.Admin },
        { id: 2, name: "rand0m", role: Roles.Member },
      ])
    })
  })

  test("Delete", async (t) => {
    const { res: deleteRes } = await helper.makeRequest("/api/teams/1/delete", "DELETE")
    t.assert.strictEqual(deleteRes.status, 204)

    const { data: getData } = await helper.makeRequest("/api/teams/1")
    t.assert.strictEqual(getData, null)
  })
})
