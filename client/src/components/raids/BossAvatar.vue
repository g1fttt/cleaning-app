<template>
  <div class="boss-avatar" :class="`boss-avatar--${size}`">
    <img class="boss-avatar__img" :src="boss.image" :alt="boss.name" />
  </div>
</template>

<script setup>
import { getBossInfo } from "@/bosses"

import { computed } from "vue"

const props = defineProps({
  bossKey: {
    type: String,
    default: "",
  },
  size: {
    type: String,
    default: "md",
    validator: (value) => ["sm", "md"].includes(value),
  },
})

const boss = computed(() => getBossInfo(props.bossKey))
</script>

<style scoped>
.boss-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: var(--color-bg);
  border: 1px solid var(--color-focused);
  flex-shrink: 0;
}

.boss-avatar--sm {
  width: 40px;
  height: 40px;
  padding: 4px;
}

.boss-avatar--md {
  width: 56px;
  height: 56px;
  padding: 6px;
}

.boss-avatar__img {
  width: 100%;
  height: 100%;
  display: block;
  image-rendering: pixelated;
}
</style>
