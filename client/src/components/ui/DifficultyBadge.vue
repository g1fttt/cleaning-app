<template>
  <span class="difficulty-badge" :class="`difficulty-badge--${difficulty}`">
    {{ label }}
  </span>
</template>

<script setup>
import { Difficulty } from "@/constants"

import { computed } from "vue"

const props = defineProps({
  difficulty: {
    type: String,
    required: true,
    validator: (value) => Object.values(Difficulty).includes(value),
  },
})

const label = computed(() => props.difficulty.toUpperCase())
</script>

<style scoped>
.difficulty-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 50px;
  height: 24px;
  padding: 0 8px;
  background-color: var(--color-bg);
  border: 1px solid var(--color-focused);
  font-size: var(--text-xs);
  font-weight: 500;
  line-height: 1;
  color: var(--color-text);
  flex-shrink: 0;
}

.difficulty-badge--easy {
  border-color: var(--color-success);
  color: var(--color-success);
}

.difficulty-badge--medium {
  border-color: var(--color-warning);
  color: var(--color-warning);
}

.difficulty-badge--hard {
  border-color: var(--color-danger);
  color: var(--color-danger);
}
</style>
