import createExpressApp from "../src/app.js"

import { once } from "node:events"
import { promisify } from "node:util"

export async function runServer() {
  const server = createExpressApp().listen(0)
  await once(server, "listening")

  const { port } = server.address()
  const baseURL = `http://127.0.0.1:${port}`

  return { server, baseURL }
}

export async function stopServer(server) {
  if (!server) {
    return
  }

  const close = promisify(server.close.bind(server))()
  {
    server.closeAllConnections()
  }
  await close
}

export function constructMakeRequest(baseURL) {
  const cookies = new Map()

  return async function makeRequest(path, method = "GET", body) {
    const headers = {}

    if (cookies.size > 0) {
      headers["Cookie"] = [...cookies.values()].join("; ")
    }

    if (body !== undefined) {
      headers["Content-Type"] = "application/json"
    }

    const res = await fetch(`${baseURL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })

    for (const rawCookie of res.headers.getSetCookie()) {
      const pair = rawCookie.split(";")[0].trim()
      const name = pair.split("=")[0]

      if (rawCookie.toLowerCase().includes("max-age=0")) {
        cookies.delete(name)
      } else {
        cookies.set(name, pair)
      }
    }

    const data = await res.json().catch(() => null)
    return { res, data }
  }
}
