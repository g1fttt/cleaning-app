<template>
  <div class="member-row">
    <div class="member-row__left">
      <div class="member-row__title-line">
        <span class="member-row__name">{{ name }}</span>
        <RoleBadge :role="role" />
        <TiredBadge v-if="isTired" />
      </div>
      <span class="member-row__subtitle">{{ subtitle }}</span>
    </div>

    <span class="member-row__damage">{{ damage }} DMG</span>
  </div>
</template>

<script setup>
import RoleBadge from "@/components/ui/RoleBadge.vue"
import TiredBadge from "@/components/ui/TiredBadge.vue"

defineProps({
  name: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    required: true,
  },
  subtitle: {
    type: String,
    required: true,
  },
  damage: {
    type: Number,
    default: 0,
  },
  isTired: {
    type: Boolean,
    default: false,
  },
})
</script>

<style scoped>
.member-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  min-height: 64px;
  padding: 10px 16px;
  background-color: var(--color-main);
  border: 1px solid var(--color-focused);
}

.member-row__left {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.member-row__title-line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.member-row__name {
  font-size: var(--text-md);
  font-weight: 500;
  line-height: 1;
  color: var(--color-text);
}

.member-row__subtitle {
  font-size: var(--text-sm);
  line-height: 1;
  color: var(--color-text);
  opacity: var(--opacity-secondary);
}

.member-row__damage {
  font-size: var(--text-md);
  font-weight: 500;
  line-height: 1;
  color: var(--color-text);
  opacity: 0.9;
  white-space: nowrap;
  flex-shrink: 0;
}
</style>
