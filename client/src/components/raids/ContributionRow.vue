<template>
  <div class="contribution-row">
    <div class="contribution-row__rail" aria-hidden="true">
      <span class="contribution-row__line" />
      <span
        class="contribution-row__marker"
        :class="{ 'contribution-row__marker--tired': event.isTired }"
      />
      <span class="contribution-row__line" />
    </div>

    <div class="contribution-row__slot">
      <div class="contribution-row__card">
        <div class="contribution-row__top">
          <span class="contribution-row__title">{{ event.taskTitle }}</span>
          <span
            class="contribution-row__damage"
            :class="{ 'contribution-row__damage--tired': event.isTired }"
          >
            −{{ event.damage }} HP
          </span>
        </div>

        <div class="contribution-row__bottom">
          <div class="contribution-row__actor-group">
            <DifficultyBadge :difficulty="event.difficulty" />
            <span class="contribution-row__actor">{{ actorLabel }}</span>
          </div>
          <span class="contribution-row__time">{{ formattedTime }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import DifficultyBadge from "@/components/ui/DifficultyBadge.vue"
import { formatDateTime } from "@/utils/format"

import { computed } from "vue"

const props = defineProps({
  event: {
    type: Object,
    required: true,
  },
})

const actorLabel = computed(() =>
  props.event.isTired ? `${props.event.userName} ~ tired` : props.event.userName,
)

const formattedTime = computed(() => formatDateTime(props.event.createdAt))
</script>

<style scoped>
.contribution-row {
  display: flex;
  align-items: stretch;
  gap: 10px;
  width: 100%;
}

.contribution-row__rail {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 10px;
  flex-shrink: 0;
}

.contribution-row__line {
  flex: 1;
  width: 1px;
  background-color: var(--color-focused);
}

.contribution-row__marker {
  width: 6px;
  height: 6px;
  background-color: var(--color-text);
  opacity: 0.55;
  flex-shrink: 0;
}

.contribution-row__marker--tired {
  background-color: var(--color-warning);
  opacity: 1;
}

.contribution-row__slot {
  flex: 1;
  min-width: 0;
  padding: 4px 0;
}

.contribution-row__card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
  padding: 10px 12px;
  background-color: var(--color-main);
  border: 1px solid var(--color-focused);
}

.contribution-row__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.contribution-row__title {
  font-size: var(--text-sm);
  font-weight: 500;
  line-height: 1.15;
  color: var(--color-text);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.contribution-row__damage {
  font-size: var(--text-sm);
  font-weight: 500;
  line-height: 1.15;
  color: var(--color-text);
  opacity: 0.9;
  white-space: nowrap;
  flex-shrink: 0;
}

.contribution-row__damage--tired {
  color: var(--color-warning);
  opacity: 1;
}

.contribution-row__bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.contribution-row__actor-group {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.contribution-row__actor {
  font-size: var(--text-sm);
  line-height: 1;
  color: var(--color-text);
  opacity: var(--opacity-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.contribution-row__time {
  font-size: var(--text-xs);
  line-height: 1;
  color: var(--color-text);
  opacity: 0.65;
  white-space: nowrap;
  flex-shrink: 0;
}
</style>
