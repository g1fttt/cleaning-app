<template>
  <span class="role-badge" :class="{ 'role-badge--admin': isAdmin }">
    {{ isAdmin ? "ADMIN" : "MEMBER" }}
  </span>
</template>

<script setup>
import { Roles } from "@/constants"

import { computed } from "vue"

const props = defineProps({
  role: {
    type: String,
    default: Roles.Member,
  },
})

const isAdmin = computed(() => props.role === Roles.Admin)
</script>

<style scoped>
.role-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 62px;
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

.role-badge--admin {
  border-color: var(--color-accent);
  color: var(--color-accent);
}
</style>
