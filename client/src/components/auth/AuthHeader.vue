<template>
  <header class="auth-header">
    <div class="auth-header__logo" aria-hidden="true" />
    <div class="auth-header__titles">
      <h1 class="auth-header__title">Cleaning App</h1>
      <p class="auth-header__subtitle">Defeat chores together</p>
    </div>
  </header>
</template>

<style scoped>
.auth-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  width: 100%;
}

.auth-header__logo {
  width: 80px;
  height: 80px;
  background-color: var(--color-main);
  border: 1px solid var(--color-focused);
}

.auth-header__titles {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.auth-header__title {
  font-size: var(--text-xl);
  font-weight: 500;
  line-height: 1.15;
  color: var(--color-text);
}

.auth-header__subtitle {
  font-size: var(--text-sm);
  font-weight: 400;
  line-height: 1.2;
  color: var(--color-text);
  opacity: var(--opacity-secondary);
}
</style>
