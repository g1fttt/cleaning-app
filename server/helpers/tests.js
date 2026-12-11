import createExpressApp from "../src/app.js"

import { once } from "node:events"
import { promisify } from "node:util"

export class TestHelper {
  constructor() {
    this.cookies = new Map()
  }

  async runServer() {
    const server = createExpressApp().listen(0)
    await once(server, "listening")

    const { port } = server.address()
    const baseURL = `http://127.0.0.1:${port}`

    this.server = server
    this.baseURL = baseURL
  }

  async stopServer() {
    if (!this.server) {
      return
    }

    const close = promisify(this.server.close.bind(this.server))()
    {
      this.server.closeAllConnections()
    }
    await close
  }

  async makeRequest(path, method = "GET", body) {
    const headers = {}

    if (this.cookies.size > 0) {
      headers["Cookie"] = [...this.cookies.values()].join("; ")
    }

    if (body !== undefined) {
      headers["Content-Type"] = "application/json"
    }

    const res = await fetch(`${this.baseURL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })

    for (const rawCookie of res.headers.getSetCookie()) {
      const pair = rawCookie.split(";")[0].trim()
      const name = pair.split("=")[0]

      if (rawCookie.toLowerCase().includes("max-age=0")) {
        this.cookies.delete(name)
      } else {
        this.cookies.set(name, pair)
      }
    }

    const data = await res.json().catch(() => null)
    return { res, data }
  }

  async createTeam(name) {
    const { data } = await this.makeRequest("/api/teams/create", "POST", { name })

    return data
  }

  async joinTeam(inviteCode) {
    await this.makeRequest("/api/teams/join", "POST", { inviteCode })
  }

  async registerUser(name) {
    const tag = "#TEST"
    const login = name + tag
    const password = name + tag

    await this.makeRequest("/api/auth/register", "POST", { name, login, password })

    return { name, login, password }
  }

  async loginAs(user) {
    await this.makeRequest("/api/auth/login", "POST", {
      login: user.login,
      password: user.password,
    })
  }
}
