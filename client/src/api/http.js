const API_BASE = "/api"

export class ApiError extends Error {
  /**
   * @param {number} status
   * @param {string} message
   * @param {Record<string, { errors?: string[] }> | null} [fieldErrors]
   */
  constructor(status, message, fieldErrors = null) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

/**
 * @param {string} path
 * @param {{ method?: string, body?: unknown, headers?: Record<string, string> }} [options]
 */
export async function apiRequest(path, options = {}) {
  const { method = "GET", body, headers = {} } = options

  const fetchOptions = {
    method,
    credentials: "include",
    headers: { ...headers },
  }

  if (body !== undefined) {
    fetchOptions.headers["Content-Type"] = "application/json"
    fetchOptions.body = JSON.stringify(body)
  }

  const response = await fetch(`${API_BASE}${path}`, fetchOptions)
  const payload = await readResponseBody(response)

  if (!response.ok) {
    const message = extractErrorMessage(response.status, payload)
    const fieldErrors = payload && typeof payload === "object" && payload.data ? payload.data : null
    throw new ApiError(response.status, message, fieldErrors)
  }

  return payload
}

async function readResponseBody(response) {
  if (response.status === 204) {
    return null
  }

  const text = await response.text()
  if (!text) {
    return null
  }

  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

function extractErrorMessage(status, payload) {
  if (status === 429) {
    return "Too many attempts. Please wait and try again."
  }

  if (payload && typeof payload === "object") {
    if (payload.data && typeof payload.data === "object") {
      for (const [field, info] of Object.entries(payload.data)) {
        const firstError = info?.errors?.[0]
        if (firstError) {
          return `${field}: ${firstError}`
        }
      }
    }

    if (typeof payload.message === "string" && payload.message.length > 0) {
      return payload.message
    }
  }

  if (typeof payload === "string" && payload.length > 0) {
    return payload
  }

  return `Request failed (${status})`
}
