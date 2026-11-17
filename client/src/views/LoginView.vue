<template>
  <div class="login-page">
    <h1>Log in</h1>

    <form @submit.prevent="handleLogin">
      <input v-model="login" type="login" placeholder="Login" required />
      <input v-model="password" type="password" placeholder="Password" required />

      <p v-if="errorMessage">{{ errorMessage }}</p>

      <button type="submit" :disabled="isLoading">Log in</button>
    </form>
  </div>
</template>

<script setup>
import { useAuthStore } from "@/stores/auth"

import { ref } from "vue"
import { useRouter } from "vue-router"

const router = useRouter()
const authStore = useAuthStore()

const login = ref("")
const password = ref("")
const errorMessage = ref("")
const isLoading = ref(false)

async function handleLogin() {
  errorMessage.value = ""
  isLoading.value = true

  try {
    await authStore.login(login.value, password.value)

    router.push("/")
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped></style>
