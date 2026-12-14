<template>
  <div class="info-popover" role="dialog" aria-label="How damage works">
    <p class="info-popover__title">How damage works</p>
    <p class="info-popover__body">
      Complete tasks to damage the boss. Share chores evenly — doing too many alone weakens your
      hits until teammates catch up.
    </p>
  </div>
</template>

<style scoped>
.info-popover {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
  padding: 12px 14px;
  background-color: var(--color-bg);
  border: 1px solid var(--color-accent);
  font-size: var(--text-sm);
  color: var(--color-text);
}

.info-popover__title {
  font-weight: 500;
}

.info-popover__body {
  font-weight: 400;
  opacity: 0.8;
}
</style>
