<template>
  <BaseModal
    :open="Boolean(raid)"
    :title="isWon ? 'Raid won!' : 'Raid lost'"
    :variant="isWon ? 'success' : 'danger'"
    :title-color="isWon ? 'success' : 'danger'"
    @close="emit('close')"
  >
    <div v-if="raid" class="result-modal__summary">
      <div class="result-modal__boss-row">
        <div class="result-modal__placeholder" aria-hidden="true" />
        <div class="result-modal__meta">
          <div class="result-modal__title-row">
            <span class="result-modal__boss-name">{{ boss.name }}</span>
            <span class="result-modal__hp">{{ hpText }}</span>
          </div>
          <p class="result-modal__outcome">{{ outcomeText }}</p>
          <p class="result-modal__counts">{{ countsText }}</p>
        </div>
      </div>

      <HpBar v-if="!isWon" :current="remainingHP" :max="raid.maxHP" />
    </div>

    <div class="result-modal__actions">
      <BaseButton variant="secondary" block @click="emit('close')">Close</BaseButton>
      <BaseButton variant="primary" block @click="emit('view-details', raid)">
        View details
      </BaseButton>
    </div>
  </BaseModal>
</template>

<script setup>
import { getBossInfo } from "@/bosses"
import HpBar from "@/components/raids/HpBar.vue"
import BaseButton from "@/components/ui/BaseButton.vue"
import BaseModal from "@/components/ui/BaseModal.vue"
import { RaidStatus } from "@/constants"
import { pluralize } from "@/utils/format"

import { computed } from "vue"

const props = defineProps({
  raid: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(["close", "view-details"])

const isWon = computed(() => props.raid?.status === RaidStatus.Won)
const boss = computed(() => getBossInfo(props.raid?.bossKey, props.raid?.bossDescription))
const remainingHP = computed(() => Math.max(0, props.raid?.currentHP ?? 0))

const hpText = computed(() => {
  if (!props.raid) {
    return ""
  }
  if (isWon.value) {
    return `${props.raid.maxHP} HP`
  }

  return `${remainingHP.value} / ${props.raid.maxHP} HP`
})

const outcomeText = computed(() =>
  isWon.value ? "Defeated before the deadline" : "Escaped after the deadline",
)

const countsText = computed(() => {
  const tasksCount = props.raid?.timeline?.length ?? props.raid?.tasksCount ?? 0
  const memberCount = props.raid?.memberCount ?? 1

  return `${pluralize(tasksCount, "task")} ~ ${pluralize(memberCount, "member")}`
})
</script>

<style scoped>
.result-modal__summary {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  padding: 12px;
  background-color: var(--color-main);
  border: 1px solid var(--color-focused);
}

.result-modal__boss-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.result-modal__placeholder {
  width: 56px;
  height: 56px;
  background-color: var(--color-bg);
  border: 1px solid var(--color-focused);
  flex-shrink: 0;
}

.result-modal__meta {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.result-modal__title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.result-modal__boss-name {
  font-size: var(--text-md);
  font-weight: 500;
  line-height: 1.1;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.result-modal__hp {
  font-size: var(--text-sm);
  font-weight: 500;
  line-height: 1.1;
  color: var(--color-text);
  opacity: var(--opacity-prominent);
  white-space: nowrap;
  flex-shrink: 0;
}

.result-modal__outcome {
  font-size: var(--text-sm);
  line-height: 1.15;
  color: var(--color-text);
  opacity: var(--opacity-secondary);
}

.result-modal__counts {
  font-size: var(--text-sm);
  line-height: 1.15;
  color: var(--color-text);
  opacity: var(--opacity-muted);
}

.result-modal__actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
</style>
