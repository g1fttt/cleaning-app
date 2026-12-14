<template>
  <span class="raid-result-badge" :class="{ 'raid-result-badge--lost': isLost }">
    {{ isLost ? "LOST" : "WON" }}
  </span>
</template>

<script setup>
import { RaidStatus } from "@/constants"

import { computed } from "vue"

const props = defineProps({
  result: {
    type: String,
    required: true,
    validator: (value) => [RaidStatus.Won, RaidStatus.Lost].includes(value),
  },
})

const isLost = computed(() => props.result === RaidStatus.Lost)
</script>

<style scoped>
.raid-result-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 50px;
  height: 24px;
  padding: 0 6px;
  background-color: var(--color-bg);
  border: 1px solid var(--color-success);
  font-size: var(--text-xs);
  font-weight: 500;
  line-height: 1;
  color: var(--color-success);
  flex-shrink: 0;
}

.raid-result-badge--lost {
  border-color: var(--color-danger);
  color: var(--color-danger);
}
</style>
