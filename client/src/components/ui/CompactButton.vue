<template>
  <button class="compact-button touch-target" type="button">
    <img :src="icon" alt="" width="14" height="14" />
    <span>{{ label }}</span>
  </button>
</template>

<script setup>
import editIcon from "@/assets/icons/edit.svg"

defineProps({
  icon: {
    type: String,
    default: editIcon,
  },
  label: {
    type: String,
    default: "Edit",
  },
})
</script>

<style scoped>
.compact-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 76px;
  height: 32px;
  padding: 6px 10px;
  background-color: var(--color-focused);
  font-size: var(--text-xs);
  font-weight: 500;
  line-height: 1;
  color: var(--color-text);
  flex-shrink: 0;
}

.compact-button:hover {
  opacity: 0.9;
}
</style>
