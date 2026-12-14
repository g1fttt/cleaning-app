import { apiRequest } from "./http"

export function registerAccount({ name, login, password }) {
  return apiRequest("/auth/register", {
    method: "POST",
    body: { name, login, password },
  })
}

export function loginAccount({ login, password }) {
  return apiRequest("/auth/login", {
    method: "POST",
    body: { login, password },
  })
}

export function logoutAccount() {
  return apiRequest("/auth/logout", {
    method: "POST",
  })
}

export function fetchCurrentUser() {
  return apiRequest("/me")
}
