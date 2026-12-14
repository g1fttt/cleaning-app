<template>
  <BaseModal :open="open" title="Join team" variant="accent" @close="handleClose">
    <p class="join-modal__description">Enter the 8-character invite code from your team admin.</p>

    <form class="join-modal__form" @submit.prevent="handleSubmit">
      <BaseInput
        v-model="inviteCode"
        label="Invite code"
        placeholder="e.g. A3F9C10B"
        :maxlength="8"
        :error="fieldError"
        required
        @update:model-value="fieldError = ''"
      />

      <p v-if="errorMessage" class="form-error" role="alert">{{ errorMessage }}</p>

      <div class="join-modal__actions">
        <BaseButton variant="secondary" block :disabled="isSubmitting" @click="handleClose">
          Cancel
        </BaseButton>
        <BaseButton variant="primary" type="submit" block :disabled="isSubmitting">
          {{ isSubmitting ? "Joining..." : "Join team" }}
        </BaseButton>
      </div>
    </form>
  </BaseModal>
</template>

<script setup>
import BaseButton from "@/components/ui/BaseButton.vue"
import BaseInput from "@/components/ui/BaseInput.vue"
import BaseModal from "@/components/ui/BaseModal.vue"
import { useTeamsStore } from "@/stores/teams"
import { extractFieldErrors } from "@/utils/errors"

import { ref, watch } from "vue"

const props = defineProps({
  open: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(["close", "joined"])

const teamsStore = useTeamsStore()

const inviteCode = ref("")
const fieldError = ref("")
const errorMessage = ref("")
const isSubmitting = ref(false)

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      inviteCode.value = ""
      fieldError.value = ""
      errorMessage.value = ""
    }
  },
)

function handleClose() {
  if (!isSubmitting.value) {
    emit("close")
  }
}

async function handleSubmit() {
  errorMessage.value = ""
  fieldError.value = ""
  const code = inviteCode.value.trim().toUpperCase()
  if (!code) {
    fieldError.value = "Invite code is required"
    return
  }

  isSubmitting.value = true

  try {
    await teamsStore.joinTeam(code)
    emit("joined")
    emit("close")
  } catch (error) {
    const parsed = extractFieldErrors(error)
    if (parsed.inviteCode) {
      fieldError.value = parsed.inviteCode
    } else {
      errorMessage.value = error instanceof Error ? error.message : "Could not join team"
    }
  } finally {
    isSubmitting.value = false
  }
}
</script>

<style scoped>
.join-modal__description {
  font-size: var(--text-sm);
  color: var(--color-text);
  opacity: var(--opacity-secondary);
}

.join-modal__form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.join-modal__actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
</style>
