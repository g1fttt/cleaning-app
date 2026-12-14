<template>
  <div class="damage-popups" aria-live="polite" aria-atomic="false">
    <div
      v-for="item in items"
      :key="item.id"
      class="damage-popup"
      :class="{ 'damage-popup--tired': item.isTired }"
    >
      {{ formatLabel(item) }}
    </div>
  </div>
</template>

<script setup>
defineProps({
  items: {
    type: Array,
    default: () => [],
  },
})

function formatLabel(item) {
  const base = `−${item.damage} HP`

  return item.isTired ? `${base} ~ tired` : base
}
</script>

<style scoped>
.damage-popups {
  position: absolute;
  top: 10px;
  right: 16px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
  pointer-events: none;
  z-index: 10;
}

.damage-popup {
  padding: 4px 10px;
  background-color: var(--color-bg);
  border: 1px solid var(--color-success);
  font-size: var(--text-sm);
  font-weight: 500;
  line-height: 1.1;
  color: var(--color-success);
  white-space: nowrap;
  animation: damage-float 1.4s ease-out forwards;
}

.damage-popup--tired {
  border-color: var(--color-warning);
  color: var(--color-warning);
}

@keyframes damage-float {
  0% {
    opacity: 0;
    transform: translateY(10px);
  }

  15% {
    opacity: 1;
    transform: translateY(0);
  }

  75% {
    opacity: 1;
    transform: translateY(-16px);
  }

  100% {
    opacity: 0;
    transform: translateY(-28px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .damage-popup {
    animation: damage-fade 1.4s ease-out forwards;
  }

  @keyframes damage-fade {
    0% {
      opacity: 0;
    }

    15% {
      opacity: 1;
    }

    80% {
      opacity: 1;
    }

    100% {
      opacity: 0;
    }
  }
}
</style>
