<template>
  <div class="page-shell">
    <NavBar
      type="detail"
      title="Start raid"
      :context="teamName"
      :role="teamRole"
      @back="handleBack"
    />

    <main class="page-content page-content--narrow start-raid-content">
      <form class="start-raid-form" @submit.prevent="handleSubmit">
        <div class="start-raid-form__fields">
          <DeadlineSelector :model-value="selectedPreset" @update:model-value="applyPreset" />

          <div class="deadline-field">
            <label class="deadline-field__label" :for="pickerID">Deadline</label>
            <div class="deadline-field__body">
              <span class="deadline-field__display">{{ formattedDeadline }}</span>
              <input
                :id="pickerID"
                ref="pickerRef"
                class="deadline-field__native"
                type="datetime-local"
                :value="localDateTime"
                :min="minLocalDateTime"
                aria-label="Deadline date and time"
                @input="handleManualDateChange"
              />
              <button
                class="deadline-field__action touch-target"
                type="button"
                aria-label="Choose deadline date and time"
                @click="openDatePicker"
              >
                <img :src="calendarIcon" alt="" width="16" height="16" />
              </button>
            </div>
            <p class="deadline-field__helper">{{ deadlineHelper }}</p>
          </div>

          <div class="preview-section">
            <span class="preview-section__label">Raid preview</span>
            <SkeletonBlock v-if="isLoading" height="168px" />
            <RaidPreviewCard
              v-else
              :blocked="!canStartRaid"
              :bossKey="preview.bossKey"
              :bossDescription="preview.bossDescription"
              :maxBossHP="preview.maxBossHP"
              :open-tasks-count="openTasksCount"
              :member-count="memberCount"
            />
          </div>
        </div>

        <p v-if="errorMessage" class="form-error" role="alert">{{ errorMessage }}</p>

        <BaseButton
          variant="accent"
          type="submit"
          block
          :disabled="!canStartRaid || isSubmitting || isLoading"
        >
          {{ isSubmitting ? "Starting raid..." : "Start raid" }}
        </BaseButton>
      </form>
    </main>
  </div>
</template>

<script setup>
import calendarIcon from "@/assets/icons/calendar.svg"
import NavBar from "@/components/layout/NavBar.vue"
import RaidPreviewCard from "@/components/raids/RaidPreviewCard.vue"
import BaseButton from "@/components/ui/BaseButton.vue"
import DeadlineSelector from "@/components/ui/DeadlineSelector.vue"
import SkeletonBlock from "@/components/ui/SkeletonBlock.vue"
import { DeadlinePresets, Roles } from "@/constants"
import { useRaidsStore } from "@/stores/raids"
import { useTasksStore } from "@/stores/tasks"
import { useTeamsStore } from "@/stores/teams"
import { formatDeadlineDisplay } from "@/utils/format"

import { computed, onMounted, ref, useId } from "vue"
import { useRoute, useRouter } from "vue-router"

const route = useRoute()
const router = useRouter()
const teamsStore = useTeamsStore()
const tasksStore = useTasksStore()
const raidsStore = useRaidsStore()

const pickerID = useId()
const pickerRef = ref(null)

const teamID = computed(() => String(route.params.teamID))
const selectedPreset = ref("3d")
const deadlineISO = ref(dateAfterHours(72).toISOString())
const preview = ref({
  maxBossHP: 0,
  bossKey: "dust_golem",
  bossDescription: "",
})
const errorMessage = ref("")
const isLoading = ref(false)
const isSubmitting = ref(false)

const teamName = computed(() => teamsStore.currentTeam?.name || "")
const teamRole = computed(() => teamsStore.currentTeam?.role || Roles.Admin)
const openTasksCount = computed(() => tasksStore.openTasks.length)
const memberCount = computed(() => Math.max(1, teamsStore.members.length))
const canStartRaid = computed(
  () => openTasksCount.value > 0 && openTasksCount.value >= memberCount.value,
)

const formattedDeadline = computed(() => formatDeadlineDisplay(deadlineISO.value))
const localDateTime = computed(() => toLocalDateTimeInput(deadlineISO.value))
const minLocalDateTime = computed(() => toLocalDateTimeInput(new Date().toISOString()))

const deadlineHelper = computed(() => {
  const diffMs = new Date(deadlineISO.value).getTime() - Date.now()
  if (Number.isNaN(diffMs) || diffMs <= 0) {
    return "Choose a future deadline"
  }

  const totalHours = Math.round(diffMs / 3600000)
  const days = Math.floor(totalHours / 24)
  const hours = totalHours % 24
  const span = days > 0 ? `${days}d ${hours}h` : `${Math.max(1, totalHours)}h`

  return `Ends in ${span} ~ boss escapes after deadline`
})

function dateAfterHours(hours) {
  const date = new Date(Date.now() + hours * 3600 * 1000)
  date.setSeconds(0, 0)

  return date
}

function toLocalDateTimeInput(iso) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return ""
  }

  const pad = (n) => String(n).padStart(2, "0")

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function applyPreset(presetKey) {
  selectedPreset.value = presetKey
  const preset = DeadlinePresets.find((item) => item.key === presetKey)
  if (preset) {
    deadlineISO.value = dateAfterHours(preset.hours).toISOString()
  }
}

function handleManualDateChange(event) {
  const value = event.target.value
  if (!value) {
    return
  }

  const parsed = new Date(value)
  if (!Number.isNaN(parsed.getTime())) {
    selectedPreset.value = ""
    deadlineISO.value = parsed.toISOString()
  }
}

function openDatePicker() {
  const input = pickerRef.value
  if (!input) {
    return
  }

  if (typeof input.showPicker === "function") {
    input.showPicker()
  } else {
    input.focus()
    input.click()
  }
}

function handleBack() {
  router.push({ name: "team", params: { teamID: teamID.value } })
}

async function loadData() {
  isLoading.value = true
  errorMessage.value = ""

  try {
    await Promise.all([teamsStore.loadTeam(teamID.value), tasksStore.loadTasks(teamID.value)])

    preview.value = await raidsStore.loadPreview(teamID.value)
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : "Failed to load raid preview"
  } finally {
    isLoading.value = false
  }
}

async function handleSubmit() {
  errorMessage.value = ""
  if (!canStartRaid.value) {
    return
  }

  if (new Date(deadlineISO.value).getTime() <= Date.now()) {
    errorMessage.value = "Deadline must be in the future"
    return
  }

  isSubmitting.value = true

  try {
    await raidsStore.startRaid(teamID.value, {
      deadline: deadlineISO.value,
    })
    await router.push({ name: "team", params: { teamID: teamID.value } })
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : "Failed to start raid"
  } finally {
    isSubmitting.value = false
  }
}

onMounted(loadData)
</script>

<style scoped>
.start-raid-content {
  display: flex;
  flex-direction: column;
}

.start-raid-form {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.start-raid-form__fields {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.deadline-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
}

.deadline-field__label {
  font-size: var(--text-sm);
  line-height: 1.2;
  color: var(--color-text);
}

.deadline-field__body {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 44px;
  padding: 0 6px 0 12px;
  background-color: var(--color-main);
  border: 1px solid var(--color-focused);
}

.deadline-field__body:focus-within {
  border-color: var(--color-accent);
}

.deadline-field__display {
  font-size: var(--text-sm);
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.deadline-field__native {
  position: absolute;
  inset: 0;
  opacity: 0;
  pointer-events: none;
}

.deadline-field__action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background-color: var(--color-focused);
  flex-shrink: 0;
}

.deadline-field__action:hover {
  opacity: 0.9;
}

.deadline-field__helper {
  font-size: var(--text-sm);
  line-height: 1.15;
  color: var(--color-text);
  opacity: var(--opacity-muted);
}

.preview-section {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
}

.preview-section__label {
  font-size: var(--text-sm);
  line-height: 1.2;
  color: var(--color-text);
}
</style>
