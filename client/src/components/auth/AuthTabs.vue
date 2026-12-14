<script setup>
defineProps({
  active: {
    type: String,
    required: true,
    validator: (value) => ["login", "register"].includes(value),
  },
})
</script>

<template>
  <nav class="auth-tabs" aria-label="Authentication">
    <RouterLink
      to="/login"
      class="auth-tabs__tab"
      :class="{ 'auth-tabs__tab--active': active === 'login' }"
    >
      <span class="auth-tabs__label">Log in</span>
      <span class="auth-tabs__indicator" />
    </RouterLink>
    <RouterLink
      to="/register"
      class="auth-tabs__tab"
      :class="{ 'auth-tabs__tab--active': active === 'register' }"
    >
      <span class="auth-tabs__label">Register</span>
      <span class="auth-tabs__indicator" />
    </RouterLink>
  </nav>
</template>

<style scoped>
.auth-tabs {
  display: flex;
  width: 100%;
  height: 48px;
  background-color: var(--color-main);
}

.auth-tabs__tab {
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.auth-tabs__tab--active {
  background-color: var(--color-focused);
}

.auth-tabs__label {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--text-lg);
  font-weight: 400;
  color: var(--color-text);
}

.auth-tabs__tab--active .auth-tabs__label {
  font-weight: 500;
}

.auth-tabs__indicator {
  height: 2px;
  width: 100%;
  background-color: transparent;
}

.auth-tabs__tab--active .auth-tabs__indicator {
  background-color: var(--color-accent);
}
</style>
