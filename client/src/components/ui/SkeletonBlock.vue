<template>
  <div class="skeleton-block" :style="{ height }" aria-hidden="true" />
</template>

<script setup>
defineProps({
  height: {
    type: String,
    default: "96px",
  },
})
</script>

<style scoped>
.skeleton-block {
  width: 100%;
  background-color: var(--color-main);
  border: 1px solid var(--color-focused);
  animation: skeleton-pulse 1.5s ease-in-out infinite;
}

@keyframes skeleton-pulse {
  0%,
  100% {
    opacity: 0.45;
  }

  50% {
    opacity: 0.8;
  }
}

@media (prefers-reduced-motion: reduce) {
  .skeleton-block {
    animation: none;
    opacity: 0.6;
  }
}
</style>
