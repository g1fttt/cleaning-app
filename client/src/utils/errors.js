import { ApiError } from "@/api/http"

/**
 * Extracts per-field validation messages from an ApiError payload.
 * @param {unknown} error
 * @returns {Record<string, string>}
 */
export function extractFieldErrors(error) {
  if (!(error instanceof ApiError) || !error.fieldErrors) {
    return {}
  }

  /** @type {Record<string, string>} */
  const result = {}
  for (const [field, info] of Object.entries(error.fieldErrors)) {
    const first = info?.errors?.[0]
    if (first) {
      result[field] = first
    }
  }

  return result
}

/**
 * @param {Record<string, string>} errors
 * @returns {boolean}
 */
export function hasFieldErrors(errors) {
  return Object.values(errors).some(Boolean)
}
