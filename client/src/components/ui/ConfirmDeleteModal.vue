<template>
  <BaseModal :open="open" :title="title" variant="danger" @close="emit('close')">
    <p class="confirm-delete__message">{{ message }}</p>

    <div class="confirm-delete__actions">
      <BaseButton variant="secondary" block :disabled="isLoading" @click="emit('close')">
        Cancel
      </BaseButton>
      <BaseButton variant="danger-solid" block :disabled="isLoading" @click="emit('confirm')">
        {{ isLoading ? "Deleting..." : confirmLabel }}
      </BaseButton>
    </div>
  </BaseModal>
</template>

<script setup>
import BaseButton from "@/components/ui/BaseButton.vue"
import BaseModal from "@/components/ui/BaseModal.vue"

defineProps({
  open: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  confirmLabel: {
    type: String,
    required: true,
  },
  isLoading: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(["close", "confirm"])
</script>

<style scoped>
.confirm-delete__message {
  font-size: var(--text-sm);
  color: var(--color-text);
  opacity: var(--opacity-secondary);
}

.confirm-delete__actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
</style>
