<template>
  <section ref="cardRef" class="boss-card">
    <DamagePopup :items="damagePopups" />

    <template v-if="raid">
      <div class="boss-card__header">
        <BossAvatar :boss-key="raid.bossKey" size="md" />

        <div class="boss-card__meta">
          <div class="boss-card__top-row">
            <h2 class="boss-card__name">{{ boss.name }}</h2>
            <span class="boss-card__deadline">{{ timeLeft }}</span>
          </div>

          <p class="boss-card__description">{{ boss.description }}</p>

          <div class="boss-card__hp-row">
            <span class="boss-card__hp">{{ currentHP }} / {{ raid.maxHP }} HP</span>
            <button
              class="boss-card__info-btn touch-target"
              type="button"
              aria-label="How damage works"
              :aria-expanded="isPopoverOpen"
              @click="isPopoverOpen = !isPopoverOpen"
            >
              ?
            </button>
          </div>
        </div>
      </div>

      <InfoPopover v-if="isPopoverOpen" />

      <HpBar :current="currentHP" :max="raid.maxHP" />

      <div v-if="isFatigued" class="boss-card__fatigue" role="status">
        Your hits are weaker now — let teammates pitch in
      </div>
    </template>

    <div v-else class="boss-card__idle">
      <div class="boss-card__idle-info">
        <h2 class="boss-card__name">No active raid</h2>
        <p class="boss-card__description">{{ idleSubtitle }}</p>
      </div>

      <button
        v-if="isAdmin"
        class="boss-card__start-btn"
        type="button"
        :disabled="!canStartRaid"
        @click="emit('start-raid')"
      >
        Start raid
      </button>
    </div>
  </section>
</template>

<script setup>
import { getBossInfo } from "@/bosses"
import BossAvatar from "@/components/raids/BossAvatar.vue"
import DamagePopup from "@/components/raids/DamagePopup.vue"
import HpBar from "@/components/raids/HpBar.vue"
import InfoPopover from "@/components/raids/InfoPopover.vue"
import { formatTimeLeft, pluralize } from "@/utils/format"

import { computed, onBeforeUnmount, ref, watch } from "vue"

const props = defineProps({
  raid: {
    type: Object,
    default: null,
  },
  isAdmin: {
    type: Boolean,
    default: false,
  },
  isFatigued: {
    type: Boolean,
    default: false,
  },
  openTasksCount: {
    type: Number,
    default: 0,
  },
  memberCount: {
    type: Number,
    default: 0,
  },
  damagePopups: {
    type: Array,
    default: () => [],
  },
})

const emit = defineEmits(["start-raid"])

const cardRef = ref(null)
const isPopoverOpen = ref(false)

const boss = computed(() => getBossInfo(props.raid?.bossKey, props.raid?.bossDescription))

const currentHP = computed(() => {
  if (!props.raid) {
    return 0
  }

  return props.raid.currentHP ?? props.raid.maxHP
})

const timeLeft = computed(() => (props.raid ? formatTimeLeft(props.raid.deadline) : ""))

const canStartRaid = computed(
  () => props.openTasksCount > 0 && props.openTasksCount >= Math.max(1, props.memberCount),
)

const idleSubtitle = computed(() => {
  if (props.openTasksCount === 0) {
    return "Add tasks to start a raid"
  }

  return `${pluralize(props.openTasksCount, "open task")} ready`
})

function onDocumentClick(event) {
  if (cardRef.value && !cardRef.value.contains(event.target)) {
    isPopoverOpen.value = false
  }
}

function onKeyDown(event) {
  if (event.key === "Escape") {
    isPopoverOpen.value = false
  }
}

watch(isPopoverOpen, (open) => {
  if (open) {
    document.addEventListener("click", onDocumentClick)
    window.addEventListener("keydown", onKeyDown)
  } else {
    document.removeEventListener("click", onDocumentClick)
    window.removeEventListener("keydown", onKeyDown)
  }
})

onBeforeUnmount(() => {
  document.removeEventListener("click", onDocumentClick)
  window.removeEventListener("keydown", onKeyDown)
})
</script>

<style scoped>
.boss-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  padding: 16px;
  background-color: var(--color-main);
  border: 1px solid var(--color-focused);
}

.boss-card__header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.boss-card__meta {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.boss-card__top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.boss-card__name {
  font-size: var(--text-lg);
  font-weight: 500;
  line-height: 1.1;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.boss-card__deadline {
  font-size: var(--text-sm);
  font-weight: 500;
  line-height: 1;
  color: var(--color-accent);
  white-space: nowrap;
  flex-shrink: 0;
}

.boss-card__description {
  font-size: var(--text-sm);
  line-height: 1.15;
  color: var(--color-text);
  opacity: var(--opacity-secondary);
}

.boss-card__hp-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.boss-card__hp {
  font-size: var(--text-sm);
  font-weight: 500;
  line-height: 1;
  color: var(--color-text);
  opacity: var(--opacity-prominent);
}

.boss-card__info-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  background-color: var(--color-bg);
  border: 1px solid var(--color-focused);
  font-size: var(--text-xs);
  font-weight: 500;
  color: var(--color-text);
  flex-shrink: 0;
}

.boss-card__info-btn:hover {
  border-color: var(--color-accent);
}

.boss-card__fatigue {
  padding: 8px 10px;
  background-color: var(--color-bg);
  border: 1px solid rgba(235, 203, 139, 0.7);
  font-size: var(--text-sm);
  color: var(--color-warning);
}

.boss-card__idle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.boss-card__idle-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.boss-card__start-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 36px;
  padding: 0 14px;
  background-color: var(--color-accent);
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--color-accent-text);
  white-space: nowrap;
  flex-shrink: 0;
}

.boss-card__start-btn:hover:not(:disabled) {
  opacity: 0.9;
}

.boss-card__start-btn:disabled {
  opacity: var(--opacity-placeholder);
}
</style>
