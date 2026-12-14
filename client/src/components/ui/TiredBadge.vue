<template>
  <span class="tired-badge">TIRED</span>
</template>

<style scoped>
.tired-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  height: 24px;
  padding: 0 8px;
  background-color: var(--color-bg);
  border: 1px solid rgba(235, 203, 139, 0.7);
  font-size: var(--text-xs);
  font-weight: 500;
  line-height: 1;
  color: var(--color-warning);
  flex-shrink: 0;
}
</style>
