<template>
  <div class="empty-state">
    <p class="empty-state__title">{{ title }}</p>
    <p class="empty-state__description">{{ description }}</p>
  </div>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
})
</script>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  padding: 20px;
  background-color: var(--color-bg);
  border: 1px dashed var(--color-focused);
  text-align: center;
}

.empty-state__title {
  font-size: var(--text-md);
  font-weight: 500;
  color: var(--color-text);
  opacity: 0.9;
}

.empty-state__description {
  font-size: var(--text-sm);
  font-weight: 400;
  color: var(--color-text);
  opacity: var(--opacity-muted);
}
</style>
