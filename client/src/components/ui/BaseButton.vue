<script setup>
defineProps({
  variant: {
    type: String,
    default: "primary",
    validator: (value) =>
      ["accent", "primary", "secondary", "danger", "danger-solid", "success"].includes(value),
  },
  type: {
    type: String,
    default: "button",
  },
  block: {
    type: Boolean,
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
})
</script>

<template>
  <button
    class="base-button"
    :class="[`base-button--${variant}`, { 'base-button--block': block }]"
    :type="type"
    :disabled="disabled"
  >
    <slot />
  </button>
</template>

<style scoped>
.base-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 0 16px;
  font-weight: 500;
  white-space: nowrap;
  transition: opacity 0.15s ease;
}

.base-button:hover:not(:disabled) {
  opacity: 0.9;
}

.base-button:active:not(:disabled) {
  opacity: 0.8;
}

.base-button:disabled {
  opacity: var(--opacity-placeholder);
}

.base-button--block {
  width: 100%;
}

.base-button--accent {
  height: 52px;
  font-size: var(--text-lg);
  background-color: var(--color-accent);
  color: var(--color-accent-text);
}

.base-button--primary {
  height: 46px;
  font-size: var(--text-md);
  background-color: var(--color-accent);
  color: var(--color-accent-text);
}

.base-button--secondary {
  height: 46px;
  font-size: var(--text-md);
  background-color: var(--color-main);
  border: 1px solid var(--color-focused);
  color: var(--color-text);
}

.base-button--danger {
  height: 46px;
  font-size: var(--text-md);
  background-color: var(--color-bg);
  border: 1px solid var(--color-danger);
  color: var(--color-danger);
}

.base-button--danger-solid {
  height: 46px;
  font-size: var(--text-md);
  background-color: var(--color-danger);
  color: var(--color-text);
}

.base-button--success {
  height: 40px;
  font-size: var(--text-sm);
  background-color: var(--color-success);
  color: var(--color-accent-text);
}
</style>
