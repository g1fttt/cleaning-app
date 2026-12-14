<template>
  <header class="nav-bar">
    <div class="nav-bar__inner">
      <div class="nav-bar__left">
        <button
          v-if="type === 'detail'"
          class="nav-bar__icon-btn touch-target"
          type="button"
          aria-label="Go back"
          @click="emit('back')"
        >
          <img :src="backIcon" alt="" width="20" height="20" />
        </button>

        <span class="nav-bar__title">{{ title }}</span>
        <span v-if="type === 'detail' && context" class="nav-bar__context">({{ context }})</span>
      </div>

      <div v-if="type === 'root'" class="nav-bar__user">
        <span class="nav-bar__username">{{ username }}</span>
        <button
          class="nav-bar__icon-btn touch-target"
          type="button"
          aria-label="Log out"
          @click="emit('logout')"
        >
          <img :src="logoutIcon" alt="" width="20" height="20" />
        </button>
      </div>

      <RoleBadge v-else-if="showRole && role" :role="role" />
    </div>
  </header>
</template>

<script setup>
import backIcon from "@/assets/icons/back.svg"
import logoutIcon from "@/assets/icons/logout.svg"
import RoleBadge from "@/components/ui/RoleBadge.vue"

defineProps({
  type: {
    type: String,
    default: "root",
    validator: (value) => ["root", "detail"].includes(value),
  },
  title: {
    type: String,
    required: true,
  },
  username: {
    type: String,
    default: "",
  },
  context: {
    type: String,
    default: "",
  },
  role: {
    type: String,
    default: "",
  },
  showRole: {
    type: Boolean,
    default: true,
  },
})

const emit = defineEmits(["back", "logout"])
</script>

<style scoped>
.nav-bar {
  width: 100%;
  height: var(--nav-height);
  background-color: var(--color-main);
}

.nav-bar__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  max-width: var(--content-max-width);
  height: 100%;
  margin-inline: auto;
  padding-inline: var(--page-gutter);
}

.nav-bar__left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.nav-bar__title {
  font-size: var(--text-lg);
  font-weight: 500;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.nav-bar__context {
  font-size: var(--text-md);
  font-weight: 400;
  color: var(--color-text);
  opacity: var(--opacity-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.nav-bar__user {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.nav-bar__username {
  font-size: var(--text-sm);
  color: var(--color-text);
}

.nav-bar__icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}
</style>
