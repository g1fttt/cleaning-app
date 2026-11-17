import { defineStore } from "pinia"
import { ref } from "vue"

const API_URL = "/api"

// TODO: Fetch wrapper

export const useAuthStore = defineStore("auth", () => {
  const user = ref(null)

  return {
    register: async (name, login, password) => {
      const res = await fetch(API_URL + "/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name, login, password }),
      })

      if (!res.ok) {
        const j = await res.json()

        throw new Error(j.message)
      }
    },
    login: async (login, password) => {
      const res = await fetch(API_URL + "/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ login, password }),
      })

      try {
        const j = await res.json()

        if (!res.ok) {
          throw new Error(j.message)
        }

        user.value = j
      } catch {
        user.value = null
      }
    },
    logout: async () => {
      await fetch(API_URL + "/auth/logout", { method: "POST", credentials: "include" })

      user.value = null
    },
    fetchUser: async () => {
      try {
        const res = await fetch(API_URL + "/me", { credentials: "include" })

        user.value = res.ok ? await res.json() : null
      } catch {
        user.value = null
      }
    },
  }
})
