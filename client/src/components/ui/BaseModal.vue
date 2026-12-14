<template>
  <Teleport to="body">
    <div v-if="open" class="modal-backdrop" @click.self="emit('close')">
      <div
        class="modal-dialog"
        :class="`modal-dialog--${variant}`"
        role="dialog"
        aria-modal="true"
        :aria-label="title"
      >
        <div class="modal-dialog__header">
          <h2 class="modal-dialog__title" :class="`modal-dialog__title--${titleColor}`">
            {{ title }}
          </h2>
          <button
            class="modal-dialog__close touch-target"
            type="button"
            aria-label="Close"
            @click="emit('close')"
          >
            <img :src="closeIcon" alt="" width="20" height="20" />
          </button>
        </div>

        <slot />
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import closeIcon from "@/assets/icons/close.svg"

import { onBeforeUnmount, watch } from "vue"

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    required: true,
  },
  variant: {
    type: String,
    default: "accent",
    validator: (value) => ["accent", "danger", "success"].includes(value),
  },
  titleColor: {
    type: String,
    default: "default",
    validator: (value) => ["default", "danger", "success"].includes(value),
  },
})

const emit = defineEmits(["close"])

function onKeyDown(event) {
  if (event.key === "Escape") {
    emit("close")
  }
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      window.addEventListener("keydown", onKeyDown)
    } else {
      window.removeEventListener("keydown", onKeyDown)
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeyDown)
})
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  background-color: rgba(46, 52, 64, 0.78);
  padding: var(--modal-top) var(--page-gutter) 24px;
  overflow-y: auto;
}

.modal-dialog {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  max-width: calc(var(--content-max-width) - var(--page-gutter) * 2);
  margin-inline: auto;
  padding: 20px;
  background-color: var(--color-bg);
  border: 1px solid var(--color-accent);
}

.modal-dialog--danger {
  border-color: var(--color-danger);
}

.modal-dialog--success {
  border-color: var(--color-success);
}

.modal-dialog__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.modal-dialog__title {
  font-size: var(--text-lg);
  font-weight: 500;
  color: var(--color-text);
}

.modal-dialog__title--danger {
  color: var(--color-danger);
}

.modal-dialog__title--success {
  color: var(--color-success);
}

.modal-dialog__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}
</style>
