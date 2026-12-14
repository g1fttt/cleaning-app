<template>
  <div class="page-shell">
    <NavBar
      type="detail"
      :title="isEdit ? 'Edit task' : 'New task'"
      :context="teamName"
      :role="teamRole"
      @back="handleBack"
    />

    <main class="page-content page-content--narrow task-form-content">
      <form class="task-form" @submit.prevent="handleSubmit">
        <div class="task-form__fields">
          <BaseInput
            v-model="title"
            label="Title"
            placeholder="e.g. Wipe kitchen counters"
            :maxlength="64"
            :error="fieldErrors.title"
            required
            @update:model-value="clearFieldError('title')"
          />

          <DifficultySelector v-model="difficulty" />

          <BaseInput
            v-model="category"
            label="Category (optional)"
            placeholder="e.g. Kitchen"
            :maxlength="64"
            :error="fieldErrors.category"
            @update:model-value="clearFieldError('category')"
          />
        </div>

        <p v-if="errorMessage" class="form-error" role="alert">{{ errorMessage }}</p>

        <BaseButton variant="accent" type="submit" block :disabled="isSubmitting || isLoading">
          {{ submitLabel }}
        </BaseButton>
      </form>

      <section v-if="canDelete" class="danger-zone">
        <div class="danger-zone__divider" />
        <BaseButton variant="danger" block :disabled="isDeleting" @click="isDeleteModalOpen = true">
          <img :src="trashIcon" alt="" width="16" height="16" />
          <span>Delete task</span>
        </BaseButton>
      </section>
    </main>

    <ConfirmDeleteModal
      :open="isDeleteModalOpen"
      title="Delete task?"
      :message="deleteMessage"
      confirm-label="Delete task"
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
import DifficultySelector from "@/components/ui/DifficultySelector.vue"
import { Difficulty, Roles, TaskStatus } from "@/constants"
import { useTasksStore } from "@/stores/tasks"
import { useTeamsStore } from "@/stores/teams"
import { extractFieldErrors, hasFieldErrors } from "@/utils/errors"

import { computed, onMounted, ref } from "vue"
import { useRoute, useRouter } from "vue-router"

const route = useRoute()
const router = useRouter()
const teamsStore = useTeamsStore()
const tasksStore = useTasksStore()

const teamID = computed(() => String(route.params.teamID))
const taskID = computed(() => route.params.taskID)
const isEdit = computed(() => Boolean(taskID.value))

const title = ref("")
const originalTitle = ref("")
const difficulty = ref(Difficulty.Easy)
const category = ref("")
const taskStatus = ref(TaskStatus.Open)
const fieldErrors = ref({})
const errorMessage = ref("")
const isLoading = ref(false)
const isSubmitting = ref(false)
const isDeleteModalOpen = ref(false)
const isDeleting = ref(false)

const teamName = computed(() => teamsStore.currentTeam?.name || "")
const teamRole = computed(() => teamsStore.currentTeam?.role || Roles.Admin)
const canDelete = computed(() => isEdit.value && taskStatus.value !== TaskStatus.Done)

const submitLabel = computed(() => {
  if (isSubmitting.value) {
    return isEdit.value ? "Saving..." : "Creating..."
  }

  return isEdit.value ? "Save changes" : "Create task"
})

const deleteMessage = computed(() => {
  const displayTitle = originalTitle.value || title.value || "this task"

  return `Permanently removes "${displayTitle}". This cannot be undone.`
})

function handleBack() {
  router.push({ name: "team", params: { teamID: teamID.value } })
}

async function loadInitialData() {
  isLoading.value = true
  errorMessage.value = ""

  try {
    if (!teamsStore.currentTeam || String(teamsStore.currentTeam.id) !== teamID.value) {
      await teamsStore.loadTeam(teamID.value)
    }

    if (isEdit.value) {
      const task = await tasksStore.loadTask(teamID.value, taskID.value)
      title.value = task.title
      originalTitle.value = task.title
      difficulty.value = task.difficulty
      category.value = task.category || ""
      taskStatus.value = task.status
    }
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : "Failed to load task"
  } finally {
    isLoading.value = false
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
  const trimmedTitle = title.value.trim()
  if (!trimmedTitle) {
    fieldErrors.value = { title: "Title is required" }
    return
  }

  isSubmitting.value = true

  try {
    const payload = {
      title: trimmedTitle,
      difficulty: difficulty.value,
      category: category.value,
    }

    if (isEdit.value) {
      await tasksStore.editTask(teamID.value, taskID.value, payload)
    } else {
      await tasksStore.createTask(teamID.value, payload)
    }

    await router.push({ name: "team", params: { teamID: teamID.value } })
  } catch (error) {
    const parsed = extractFieldErrors(error)
    if (hasFieldErrors(parsed)) {
      fieldErrors.value = parsed
    } else {
      errorMessage.value = error instanceof Error ? error.message : "Failed to save task"
    }
  } finally {
    isSubmitting.value = false
  }
}

async function handleDelete() {
  isDeleting.value = true
  errorMessage.value = ""

  try {
    await tasksStore.deleteTask(teamID.value, taskID.value)
    isDeleteModalOpen.value = false
    await router.push({ name: "team", params: { teamID: teamID.value } })
  } catch (error) {
    isDeleteModalOpen.value = false
    errorMessage.value = error instanceof Error ? error.message : "Failed to delete task"
  } finally {
    isDeleting.value = false
  }
}

onMounted(loadInitialData)
</script>

<style scoped>
.task-form-content {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.task-form {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.task-form__fields {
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
