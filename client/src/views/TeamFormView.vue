<template>
  <div class="page-shell">
    <NavBar
      type="detail"
      :title="isEdit ? 'Edit team' : 'Create team'"
      :context="isEdit ? originalName : ''"
      :show-role="isEdit"
      :role="teamRole"
      @back="handleBack"
    />

    <main class="page-content page-content--narrow team-form-content">
      <form class="team-form" @submit.prevent="handleSubmit">
        <div class="team-form__fields">
          <BaseInput
            v-model="name"
            label="Team name"
            placeholder="e.g. Family"
            :maxlength="64"
            :error="fieldErrors.name"
            required
            @update:model-value="clearFieldError('name')"
          />

          <StepperField
            v-model="maxClaimedTasks"
            label="Max claimed tasks"
            helper="How many tasks a member can hold at once"
            :min="1"
          />
        </div>

        <p v-if="errorMessage" class="form-error" role="alert">{{ errorMessage }}</p>

        <BaseButton variant="accent" type="submit" block :disabled="isSubmitting || isLoadingTeam">
          {{ submitLabel }}
        </BaseButton>
      </form>

      <section v-if="isEdit" class="danger-zone">
        <div class="danger-zone__divider" />
        <BaseButton variant="danger" block :disabled="isDeleting" @click="isDeleteModalOpen = true">
          <img :src="trashIcon" alt="" width="16" height="16" />
          <span>Delete team</span>
        </BaseButton>
      </section>
    </main>

    <ConfirmDeleteModal
      :open="isDeleteModalOpen"
      title="Delete team?"
      :message="deleteMessage"
      confirm-label="Delete team"
      :is-loading="isDeleting"
      @close="isDeleteModalOpen = false"
      @confirm="handleDelete"
    />
  </div>
</template>

<script setup>
import trashIcon from "@/assets/icons/trash.svg"
import NavBar from "@/components/layout/NavBar.vue"
import BaseButton from "@/components/ui/BaseButton.vue"
import BaseInput from "@/components/ui/BaseInput.vue"
import ConfirmDeleteModal from "@/components/ui/ConfirmDeleteModal.vue"
import StepperField from "@/components/ui/StepperField.vue"
import { Roles } from "@/constants"
import { useTeamsStore } from "@/stores/teams"
import { extractFieldErrors, hasFieldErrors } from "@/utils/errors"

import { computed, onMounted, ref } from "vue"
import { useRoute, useRouter } from "vue-router"

const route = useRoute()
const router = useRouter()
const teamsStore = useTeamsStore()

const teamID = computed(() => route.params.teamID)
const isEdit = computed(() => Boolean(teamID.value))

const name = ref("")
const originalName = ref("")
const maxClaimedTasks = ref(3)
const teamRole = ref(Roles.Admin)
const fieldErrors = ref({})
const errorMessage = ref("")
const isLoadingTeam = ref(false)
const isSubmitting = ref(false)
const isDeleteModalOpen = ref(false)
const isDeleting = ref(false)

const submitLabel = computed(() => {
  if (isSubmitting.value) {
    return isEdit.value ? "Saving..." : "Creating..."
  }

  return isEdit.value ? "Save changes" : "Create team"
})

const deleteMessage = computed(() => {
  const displayName = originalName.value || name.value || "this team"

  return `Permanently removes "${displayName}", all its tasks, and raid history. This cannot be undone.`
})

function handleBack() {
  if (isEdit.value) {
    router.push({ name: "team", params: { teamID: teamID.value }, query: { tab: "party" } })
    return
  }

  router.push({ name: "home" })
}

async function loadExistingTeam() {
  if (!isEdit.value) {
    return
  }

  isLoadingTeam.value = true
  errorMessage.value = ""

  try {
    const team = await teamsStore.loadTeam(teamID.value)
    name.value = team.name
    originalName.value = team.name
    maxClaimedTasks.value = team.maxClaimedTasks
    teamRole.value = team.role
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : "Failed to load team"
  } finally {
    isLoadingTeam.value = false
  }
}

function clearFieldError(field) {
  if (fieldErrors.value[field]) {
    fieldErrors.value = { ...fieldErrors.value, [field]: "" }
  }
}

async function handleSubmit() {
  errorMessage.value = ""
  fieldErrors.value = {}
  const trimmedName = name.value.trim()
  if (!trimmedName) {
    fieldErrors.value = { name: "Team name is required" }
    return
  }

  isSubmitting.value = true

  try {
    if (isEdit.value) {
      await teamsStore.updateTeam(teamID.value, {
        name: trimmedName,
        maxClaimedTasks: maxClaimedTasks.value,
      })
      await router.push({
        name: "team",
        params: { teamID: teamID.value },
        query: { tab: "party" },
      })
    } else {
      await teamsStore.createTeam({
        name: trimmedName,
        maxClaimedTasks: maxClaimedTasks.value,
      })
      await router.push({ name: "home" })
    }
  } catch (error) {
    const parsed = extractFieldErrors(error)
    if (hasFieldErrors(parsed)) {
      fieldErrors.value = parsed
    } else {
      errorMessage.value = error instanceof Error ? error.message : "Failed to save team"
    }
  } finally {
    isSubmitting.value = false
  }
}

async function handleDelete() {
  isDeleting.value = true
  errorMessage.value = ""

  try {
    await teamsStore.deleteTeam(teamID.value)
    isDeleteModalOpen.value = false
    await router.push({ name: "home" })
  } catch (error) {
    isDeleteModalOpen.value = false
    errorMessage.value = error instanceof Error ? error.message : "Failed to delete team"
  } finally {
    isDeleting.value = false
  }
}

onMounted(loadExistingTeam)
</script>

<style scoped>
.team-form-content {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.team-form {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.team-form__fields {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.danger-zone {
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.danger-zone__divider {
  width: 100%;
  height: 1px;
  background-color: var(--color-focused);
}
</style>
