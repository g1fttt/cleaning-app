<template>
  <div v-if="blocked" class="preview-card preview-card--blocked">
    <p class="preview-card__warning-title">Not enough open tasks</p>
    <p class="preview-card__description">
      Add at least {{ minTasksLabel }} (1 per member) before starting a raid.
    </p>
    <p class="preview-card__muted">{{ countsLine }}</p>
  </div>

  <div v-else class="preview-card">
    <div class="preview-card__header">
      <div class="preview-card__placeholder" aria-hidden="true" />
      <div class="preview-card__meta">
        <div class="preview-card__title-row">
          <span class="preview-card__name">{{ boss.name }}</span>
          <span class="preview-card__hp">{{ maxBossHP }} HP</span>
        </div>
        <p class="preview-card__description">{{ boss.description }}</p>
      </div>
    </div>

    <div class="preview-card__divider" />

    <div class="preview-card__summary">
      <p class="preview-card__counts">{{ countsLine }}</p>
      <p class="preview-card__muted">Boss HP locks when the raid starts</p>
    </div>
  </div>
</template>

<script setup>
import { getBossInfo } from "@/bosses"
import { pluralize } from "@/utils/format"

import { computed } from "vue"

const props = defineProps({
  blocked: {
    type: Boolean,
    default: false,
  },
  bossKey: {
    type: String,
    default: "dust_golem",
  },
  bossDescription: {
    type: String,
    default: "",
  },
  maxBossHP: {
    type: Number,
    default: 0,
  },
  openTasksCount: {
    type: Number,
    default: 0,
  },
  memberCount: {
    type: Number,
    default: 1,
  },
})

const boss = computed(() => getBossInfo(props.bossKey, props.bossDescription))
const minRequired = computed(() => Math.max(1, props.memberCount))
const minTasksLabel = computed(() => pluralize(minRequired.value, "open task"))
const countsLine = computed(
  () =>
    `${pluralize(props.openTasksCount, "open task")} ~ ${pluralize(props.memberCount, "member")}`,
)
</script>

<style scoped>
.preview-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  padding: 16px;
  background-color: var(--color-main);
  border: 1px solid var(--color-focused);
}

.preview-card--blocked {
  gap: 8px;
  background-color: var(--color-bg);
  border-color: var(--color-warning);
}

.preview-card__header {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.preview-card__placeholder {
  width: 56px;
  height: 56px;
  background-color: var(--color-bg);
  border: 1px solid var(--color-focused);
  flex-shrink: 0;
}

.preview-card__meta {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.preview-card__title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.preview-card__name {
  font-size: var(--text-lg);
  font-weight: 500;
  line-height: 1.1;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.preview-card__hp {
  font-size: var(--text-sm);
  font-weight: 500;
  line-height: 1;
  color: var(--color-text);
  opacity: var(--opacity-prominent);
  white-space: nowrap;
  flex-shrink: 0;
}

.preview-card__warning-title {
  font-size: var(--text-md);
  font-weight: 500;
  line-height: 1.1;
  color: var(--color-warning);
}

.preview-card__description {
  font-size: var(--text-sm);
  line-height: 1.2;
  color: var(--color-text);
  opacity: var(--opacity-secondary);
}

.preview-card__divider {
  width: 100%;
  height: 1px;
  background-color: var(--color-focused);
}

.preview-card__summary {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.preview-card__counts {
  font-size: var(--text-sm);
  line-height: 1.2;
  color: var(--color-text);
  opacity: var(--opacity-prominent);
}

.preview-card__muted {
  font-size: var(--text-sm);
  line-height: 1.2;
  color: var(--color-text);
  opacity: var(--opacity-muted);
}
</style>
