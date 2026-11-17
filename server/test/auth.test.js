import createExpressApp from "../src/app.js"

import { test, describe, before, after } from "node:test"
import { once } from "node:events"
import { promisify } from "node:util"

describe("Auth", () => {
  let server
  let baseURL

  before(async () => {
    server = createExpressApp().listen(0)
    await once(server, "listening")

    const { port } = server.address()
    baseURL = `http://127.0.0.1:${port}`
  })

  after(async () => {
    if (server) {
      const close = promisify(server.close.bind(server))()
      server.closeAllConnections()
      await close
    }
  })

  async function makeRequest(path, method, body) {
    const res = await fetch(baseURL + path, {
      method: method,
      body: JSON.stringify(body),
      headers: { "Content-Type": "application/json" },
    })

    let j = {}

    try {
      j = await res.json()
    } catch {}

    return { res, j }
  }

  test("Log in as unknown user", async (t) => {
    const { res } = await makeRequest("/api/auth/login", "POST", {
      login: "g1fto4ek",
      password: "hello_world",
    })

    // Invalid login or password
    t.assert.strictEqual(res.status, 401)
  })

  test("Register and log in", (t) => {
    t.test("Register", async (t) => {
      const { res } = await makeRequest("/api/auth/register", "POST", {
        name: "g1fttt",
        login: "podarunok",
        password: "123abcdef_",
      })

      t.assert.strictEqual(res.status, 201)
    })

    t.test("Log in", async (t) => {
      const { res, j } = await makeRequest("/api/auth/login", "POST", {
        login: "podarunok",
        password: "123abcdef_",
      })

      t.assert.strictEqual(res.status, 200)
      t.assert.partialDeepStrictEqual(j, {
        id: 1,
        login: "podarunok",
        name: "g1fttt",
      })
    })
  })
})
