<template>
  <div
    class="hp-bar"
    role="progressbar"
    :aria-valuenow="current"
    :aria-valuemin="0"
    :aria-valuemax="max"
  >
    <div class="hp-bar__fill" :style="{ width: `${percentage}%` }" />
  </div>
</template>

<script setup>
import { computed } from "vue"

const props = defineProps({
  current: {
    type: Number,
    required: true,
  },
  max: {
    type: Number,
    required: true,
  },
})

const percentage = computed(() => {
  if (props.max <= 0) {
    return 0
  }

  return Math.max(0, Math.min(100, (props.current / props.max) * 100))
})
</script>

<style scoped>
.hp-bar {
  width: 100%;
  height: 10px;
  background-color: var(--color-bg);
  overflow: hidden;
}

.hp-bar__fill {
  height: 100%;
  background-color: var(--color-danger);
  transition: width 0.3s ease;
}
</style>
