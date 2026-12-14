<template>
  <section class="raid-summary">
    <div class="raid-summary__header">
      <div class="raid-summary__placeholder" aria-hidden="true" />
      <div class="raid-summary__meta">
        <div class="raid-summary__title-row">
          <h2 class="raid-summary__name">{{ boss.name }}</h2>
          <RaidResultBadge :result="raid.status" />
        </div>
        <p class="raid-summary__description">{{ boss.description }}</p>
      </div>
    </div>

    <div class="raid-summary__divider" />

    <div class="raid-summary__stats">
      <div class="raid-summary__dates-row">
        <span class="raid-summary__dates">{{ dateRange }}</span>
        <span class="raid-summary__hp">{{ hpText }}</span>
      </div>
      <p class="raid-summary__counts">{{ countsText }}</p>
    </div>
  </section>
</template>

<script setup>
import { getBossInfo } from "@/bosses"
import RaidResultBadge from "@/components/ui/RaidResultBadge.vue"
import { RaidStatus } from "@/constants"
import { formatDateRange, pluralize } from "@/utils/format"

import { computed } from "vue"

const props = defineProps({
  raid: {
    type: Object,
    required: true,
  },
  tasksCount: {
    type: Number,
    default: 0,
  },
  memberCount: {
    type: Number,
    default: 1,
  },
})

const boss = computed(() => getBossInfo(props.raid.bossKey, props.raid.bossDescription))
const dateRange = computed(() => formatDateRange(props.raid.startedAt, props.raid.finishedAt))

const hpText = computed(() => {
  if (props.raid.status === RaidStatus.Won) {
    return `${props.raid.maxHP} HP`
  }

  const dealt = Math.round(Math.max(0, props.raid.maxHP - (props.raid.currentHP ?? 0)) * 10) / 10

  return `${dealt} / ${props.raid.maxHP} HP`
})

const countsText = computed(
  () =>
    `${pluralize(props.tasksCount, "task")} completed ~ ${pluralize(props.memberCount, "member")}`,
)
</script>

<style scoped>
.raid-summary {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  padding: 16px;
  background-color: var(--color-main);
  border: 1px solid var(--color-focused);
}

.raid-summary__header {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.raid-summary__placeholder {
  width: 56px;
  height: 56px;
  background-color: var(--color-bg);
  border: 1px solid var(--color-focused);
  flex-shrink: 0;
}

.raid-summary__meta {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.raid-summary__title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.raid-summary__name {
  font-size: var(--text-lg);
  font-weight: 500;
  line-height: 1.1;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.raid-summary__description {
  font-size: var(--text-sm);
  line-height: 1.2;
  color: var(--color-text);
  opacity: var(--opacity-secondary);
}

.raid-summary__divider {
  width: 100%;
  height: 1px;
  background-color: var(--color-focused);
}

.raid-summary__stats {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.raid-summary__dates-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.raid-summary__dates {
  font-size: var(--text-sm);
  line-height: 1.2;
  color: var(--color-text);
  opacity: var(--opacity-secondary);
}

.raid-summary__hp {
  font-size: var(--text-sm);
  font-weight: 500;
  line-height: 1.2;
  color: var(--color-text);
  opacity: var(--opacity-prominent);
}

.raid-summary__counts {
  font-size: var(--text-sm);
  line-height: 1.2;
  color: var(--color-text);
  opacity: var(--opacity-muted);
}
</style>
