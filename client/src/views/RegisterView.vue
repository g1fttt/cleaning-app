<script setup>
import { ref } from "vue"
import { useRouter } from "vue-router"

import AuthHeader from "@/components/auth/AuthHeader.vue"
import AuthTabs from "@/components/auth/AuthTabs.vue"
import BaseButton from "@/components/ui/BaseButton.vue"
import BaseInput from "@/components/ui/BaseInput.vue"
import { useAuthStore } from "@/stores/auth"
import { extractFieldErrors, hasFieldErrors } from "@/utils/errors"

const router = useRouter()
const authStore = useAuthStore()

const name = ref("")
const login = ref("")
const password = ref("")
const confirmPassword = ref("")
const fieldErrors = ref({})
const errorMessage = ref("")
const isSubmitting = ref(false)

function clearFieldError(field) {
  if (fieldErrors.value[field]) {
    fieldErrors.value = { ...fieldErrors.value, [field]: "" }
  }
}

async function handleSubmit() {
  errorMessage.value = ""
  fieldErrors.value = {}

  if (!name.value.trim()) {
    fieldErrors.value = { name: "Name is required" }
    return
  }

  if (!login.value.trim()) {
    fieldErrors.value = { login: "Login is required" }
    return
  }

  if (password.value.length < 8) {
    fieldErrors.value = { password: "Password must be at least 8 characters" }
    return
  }

  if (password.value !== confirmPassword.value) {
    fieldErrors.value = { confirmPassword: "Passwords do not match" }
    return
  }

  isSubmitting.value = true

  try {
    const trimmedLogin = login.value.trim()
    await authStore.register(name.value.trim(), trimmedLogin, password.value)
    await authStore.login(trimmedLogin, password.value)
    await router.push("/")
  } catch (error) {
    const parsed = extractFieldErrors(error)
    if (hasFieldErrors(parsed)) {
      fieldErrors.value = parsed
    } else {
      errorMessage.value = error instanceof Error ? error.message : "Failed to register"
    }
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <main class="page-shell">
    <div class="auth-page">
      <AuthHeader />
      <AuthTabs class="auth-page__tabs" active="register" />

      <form class="auth-page__form" @submit.prevent="handleSubmit">
        <div class="auth-page__fields">
          <BaseInput
            v-model="name"
            label="Name"
            placeholder="Your display name"
            autocomplete="name"
            :maxlength="64"
            :error="fieldErrors.name"
            required
            @update:model-value="clearFieldError('name')"
          />
          <BaseInput
            v-model="login"
            label="Login"
            placeholder="Choose a login"
            autocomplete="username"
            :maxlength="32"
            :error="fieldErrors.login"
            required
            @update:model-value="clearFieldError('login')"
          />
          <BaseInput
            v-model="password"
            label="Password"
            type="password"
            placeholder="At least 8 characters"
            autocomplete="new-password"
            :minlength="8"
            :maxlength="48"
            :error="fieldErrors.password"
            required
            @update:model-value="clearFieldError('password')"
          />
          <BaseInput
            v-model="confirmPassword"
            label="Confirm password"
            type="password"
            placeholder="Repeat your password"
            autocomplete="new-password"
            :minlength="8"
            :maxlength="48"
            :error="fieldErrors.confirmPassword"
            required
            @update:model-value="clearFieldError('confirmPassword')"
          />
        </div>

        <p v-if="errorMessage" class="form-error" role="alert">{{ errorMessage }}</p>

        <BaseButton
          class="auth-page__submit"
          variant="accent"
          type="submit"
          block
          :disabled="isSubmitting"
        >
          {{ isSubmitting ? "Creating account..." : "Register" }}
        </BaseButton>
      </form>
    </div>
  </main>
</template>

<style scoped>
.auth-page {
  width: 100%;
  max-width: var(--content-max-width);
  margin-inline: auto;
  padding: 72px var(--page-gutter) 48px;
}

.auth-page__tabs {
  margin-top: 26px;
}

.auth-page__form {
  margin-top: 24px;
  display: flex;
  flex-direction: column;
}

.auth-page__fields {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.auth-page__form .form-error {
  margin-top: 16px;
}

.auth-page__submit {
  margin-top: 32px;
}
</style>
