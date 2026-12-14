import { computed, ref } from "vue"
import { defineStore } from "pinia"

import { fetchCurrentUser, loginAccount, logoutAccount, registerAccount } from "@/api/auth"

export const useAuthStore = defineStore("auth", () => {
  const user = ref(null)
  const initialized = ref(false)
  let initPromise = null

  const isAuthenticated = computed(() => user.value !== null)

  async function fetchUser() {
    try {
      user.value = await fetchCurrentUser()
    } catch {
      user.value = null
    } finally {
      initialized.value = true
    }
  }

  function init() {
    if (initialized.value) {
      return Promise.resolve()
    }
    if (!initPromise) {
      initPromise = fetchUser().finally(() => {
        initPromise = null
      })
    }
    return initPromise
  }

  async function register(name, login, password) {
    await registerAccount({ name, login, password })
  }

  async function login(loginName, password) {
    const loggedInUser = await loginAccount({ login: loginName, password })
    user.value = loggedInUser
    initialized.value = true
    return loggedInUser
  }

  async function logout() {
    try {
      await logoutAccount()
    } finally {
      user.value = null
    }
  }

  return {
    user,
    initialized,
    isAuthenticated,
    init,
    fetchUser,
    register,
    login,
    logout,
  }
})
