<script setup>
import { ref } from "vue"
import { useRoute, useRouter } from "vue-router"

import AuthHeader from "@/components/auth/AuthHeader.vue"
import AuthTabs from "@/components/auth/AuthTabs.vue"
import BaseButton from "@/components/ui/BaseButton.vue"
import BaseInput from "@/components/ui/BaseInput.vue"
import { useAuthStore } from "@/stores/auth"
import { extractFieldErrors, hasFieldErrors } from "@/utils/errors"

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const login = ref("")
const password = ref("")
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
  isSubmitting.value = true

  try {
    await authStore.login(login.value.trim(), password.value)
    const redirect = typeof route.query.redirect === "string" ? route.query.redirect : "/"
    await router.push(redirect)
  } catch (error) {
    const parsed = extractFieldErrors(error)
    if (hasFieldErrors(parsed)) {
      fieldErrors.value = parsed
    } else {
      errorMessage.value = error instanceof Error ? error.message : "Failed to log in"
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
      <AuthTabs class="auth-page__tabs" active="login" />

      <form class="auth-page__form" @submit.prevent="handleSubmit">
        <div class="auth-page__fields">
          <BaseInput
            v-model="login"
            label="Login"
            placeholder="Enter your login"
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
            placeholder="Enter your password"
            autocomplete="current-password"
            :maxlength="48"
            :error="fieldErrors.password"
            required
            @update:model-value="clearFieldError('password')"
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
          {{ isSubmitting ? "Logging in..." : "Log in" }}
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
