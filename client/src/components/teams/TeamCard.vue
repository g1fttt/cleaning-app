<template>
  <RouterLink :to="teamLink" class="team-card">
    <div class="team-card__header">
      <div class="team-card__info">
        <span class="team-card__name">{{ team.name }}</span>
        <span class="team-card__meta">{{ metaLine }}</span>
      </div>

      <div class="team-card__right">
        <RoleBadge :role="team.role" />
        <img :src="chevronIcon" alt="" width="16" height="16" />
      </div>
    </div>

    <div class="team-card__divider" />

    <div v-if="team.activeRaid" class="team-card__raid">
      <div class="team-card__boss-row">
        <div class="team-card__boss-placeholder" aria-hidden="true" />
        <div class="team-card__boss-info">
          <div class="team-card__boss-header">
            <span class="team-card__boss-name">{{ boss.name }}</span>
            <span class="team-card__deadline">{{ timeLeft }}</span>
          </div>
          <span class="team-card__hp">{{ currentHP }} / {{ team.activeRaid.maxHP }} HP</span>
        </div>
      </div>

      <HpBar :current="currentHP" :max="team.activeRaid.maxHP" />
    </div>

    <div v-else class="team-card__idle">
      <span>No active raid</span>
      <span>{{ openTasksLabel }}</span>
    </div>
  </RouterLink>
</template>

<script setup>
import chevronIcon from "@/assets/icons/chevron.svg"
import { getBossInfo } from "@/bosses"
import HpBar from "@/components/raids/HpBar.vue"
import RoleBadge from "@/components/ui/RoleBadge.vue"
import { formatTimeLeft, pluralize } from "@/utils/format"

import { computed } from "vue"

const props = defineProps({
  team: {
    type: Object,
    required: true,
  },
})

const teamLink = computed(() => `/teams/${props.team.id}`)

const metaLine = computed(() => {
  const membersText = pluralize(props.team.memberCount ?? 0, "member")
  if (!props.team.activeRaid && (props.team.myClaimedCount ?? 0) === 0) {
    return membersText
  }

  return `${membersText} ~ ${props.team.myClaimedCount ?? 0}/${props.team.maxClaimedTasks} claimed`
})

const boss = computed(() =>
  getBossInfo(props.team.activeRaid?.bossKey, props.team.activeRaid?.bossDescription),
)

const currentHP = computed(() => {
  const raid = props.team.activeRaid
  if (!raid) {
    return 0
  }

  return raid.currentHP ?? raid.maxHP
})

const timeLeft = computed(() =>
  props.team.activeRaid ? formatTimeLeft(props.team.activeRaid.deadline) : "",
)

const openTasksLabel = computed(() => pluralize(props.team.openTasksCount ?? 0, "open task"))
</script>

<style scoped>
.team-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  padding: 16px;
  background-color: var(--color-main);
  border: 1px solid var(--color-focused);
}

.team-card:hover {
  border-color: var(--color-accent);
}

.team-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.team-card__info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.team-card__name {
  font-size: var(--text-lg);
  font-weight: 500;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.team-card__meta {
  font-size: var(--text-sm);
  color: var(--color-text);
  opacity: var(--opacity-secondary);
}

.team-card__right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.team-card__divider {
  width: 100%;
  height: 1px;
  background-color: var(--color-focused);
}

.team-card__raid {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.team-card__boss-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.team-card__boss-placeholder {
  width: 40px;
  height: 40px;
  background-color: var(--color-bg);
  border: 1px solid var(--color-focused);
  flex-shrink: 0;
}

.team-card__boss-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.team-card__boss-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.team-card__boss-name {
  font-size: var(--text-md);
  font-weight: 500;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.team-card__deadline {
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--color-accent);
  white-space: nowrap;
  flex-shrink: 0;
}

.team-card__hp {
  font-size: var(--text-sm);
  color: var(--color-text);
  opacity: 0.8;
}

.team-card__idle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: var(--text-sm);
  color: var(--color-text);
  opacity: var(--opacity-secondary);
}
</style>
