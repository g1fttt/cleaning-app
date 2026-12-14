<template>
  <header class="auth-header">
    <div class="auth-header__logo">
      <img class="auth-header__logo-img" :src="logoImage" alt="Cleaning App" />
    </div>
    <div class="auth-header__titles">
      <h1 class="auth-header__title">Cleaning App</h1>
      <p class="auth-header__subtitle">Defeat chores together</p>
    </div>
  </header>
</template>

<script setup>
import logoImage from "@/assets/logo.svg"
</script>

<style scoped>
.auth-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  width: 100%;
}

.auth-header__logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 80px;
  height: 80px;
  padding: 10px;
  background-color: var(--color-main);
  border: 1px solid var(--color-focused);
}

.auth-header__logo-img {
  width: 100%;
  height: 100%;
  display: block;
  image-rendering: pixelated;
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
