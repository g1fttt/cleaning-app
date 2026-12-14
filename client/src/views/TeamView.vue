<template>
  <div class="page-shell">
    <NavBar
      type="detail"
      :title="teamsStore.currentTeam?.name || 'Team'"
      :role="teamsStore.currentTeam?.role || ''"
      @back="router.push({ name: 'home' })"
    />

    <main class="page-content team-content">
      <p v-if="errorMessage" class="form-error" role="alert">{{ errorMessage }}</p>

      <BossRaidCard
        :raid="activeRaid"
        :is-admin="isAdmin"
        :is-fatigued="isCurrentUserTired"
        :open-tasks-count="tasksStore.openTasks.length"
        :member-count="teamsStore.members.length"
        :damage-popups="damagePopups"
        @start-raid="handleStartRaid"
      />

      <SectionTabs v-model="activeTab" />

      <template v-if="activeTab === 'tasks'">
        <div class="tasks-toolbar">
          <div class="tasks-filters" role="tablist" aria-label="Task filter">
            <button
              class="filter-pill"
              :class="{ 'filter-pill--active': activeFilter === 'mine' }"
              type="button"
              role="tab"
              :aria-selected="activeFilter === 'mine'"
              @click="activeFilter = 'mine'"
            >
              Mine {{ tasksStore.mineTasks.length }}/{{ maxClaimedTasks }}
            </button>

            <button
              class="filter-pill"
              :class="{ 'filter-pill--active': activeFilter === 'open' }"
              type="button"
              role="tab"
              :aria-selected="activeFilter === 'open'"
              @click="activeFilter = 'open'"
            >
              Open {{ tasksStore.openTasks.length }}
            </button>

            <button
              class="filter-pill"
              :class="{ 'filter-pill--active': activeFilter === 'done' }"
              type="button"
              role="tab"
              :aria-selected="activeFilter === 'done'"
              @click="activeFilter = 'done'"
            >
              Done {{ tasksStore.doneTasks.length }}
            </button>
          </div>

          <button
            v-if="isAdmin"
            class="add-task-btn"
            type="button"
            @click="router.push({ name: 'task-create', params: { teamID } })"
          >
            + Task
          </button>
        </div>

        <p v-if="actionError" class="form-error" role="alert">{{ actionError }}</p>

        <div
          v-if="tasksStore.isLoading && tasksStore.tasks.length === 0"
          class="tasks-list"
          aria-busy="true"
          aria-label="Loading tasks"
        >
          <SkeletonBlock height="140px" />
          <SkeletonBlock height="140px" />
        </div>

        <div v-else-if="visibleTasks.length > 0" class="tasks-list">
          <TaskCard
            v-for="task in visibleTasks"
            :key="task.id"
            :task="task"
            :currentUserID="authStore.user?.id ?? null"
            :assignee-name="memberNameByID(task.assigneeID)"
            :is-admin="isAdmin"
            :has-active-raid="Boolean(activeRaid)"
            :expected-damage="raidsStore.expectedDamage(task.difficulty)"
            :claim-disabled="isAtClaimLimit"
            :busy="busyTaskID !== null && busyTaskID === task.id"
            @edit="handleEditTask"
            @claim="handleClaimTask"
            @unclaim="handleUnclaimTask"
            @complete="handleCompleteTask"
          />
        </div>

        <EmptyState
          v-else
          :title="emptyStateCopy.title"
          :description="emptyStateCopy.description"
        />
      </template>

      <template v-else>
        <section class="party-section">
          <div class="party-section__header">
            <h2 class="party-section__title">Members</h2>
            <span class="party-section__count">{{ membersCountLabel }}</span>
          </div>

          <MemberRow
            v-for="member in teamsStore.members"
            :key="member.id"
            :name="member.name"
            :role="member.role"
            :subtitle="`${claimedCountByUser(member.id)}/${maxClaimedTasks} tasks`"
            :damage="memberDamageByID(member.id)"
            :is-tired="memberTiredByID(member.id)"
          />
        </section>

        <section v-if="isAdmin" class="party-card">
          <div class="party-card__info">
            <h2 class="party-card__title">Team settings</h2>
            <p class="party-card__subtitle">{{ maxTasksLabel }}</p>
          </div>

          <CompactButton
            :icon="editIcon"
            label="Edit"
            @click="router.push({ name: 'team-edit', params: { teamID } })"
          />
        </section>

        <section class="party-card">
          <div class="party-card__info">
            <h2 class="party-card__title">Invite code</h2>
            <p class="party-card__code">{{ teamsStore.currentTeam?.inviteCode || "" }}</p>
          </div>

          <CompactButton
            :icon="copyIcon"
            :label="isCodeCopied ? 'Copied' : 'Copy'"
            @click="handleCopyInviteCode"
          />
        </section>

        <section class="party-section">
          <h2 class="party-section__title">Raid history</h2>

          <div v-if="raidsStore.history.length > 0" class="history-list">
            <button
              v-for="raid in raidsStore.history"
              :key="raid.id"
              class="history-row"
              type="button"
              @click="handleOpenRaidDetail(raid)"
            >
              <div class="history-row__info">
                <span class="history-row__boss">{{ getBossInfo(raid.bossKey).name }}</span>
                <span class="history-row__date">{{ formatShortDate(raid.finishedAt) }}</span>
              </div>
              <RaidResultBadge :result="raid.status" />
            </button>
          </div>

          <EmptyState
            v-else
            title="No completed raids yet"
            description="Finished raids will appear here with their results."
          />
        </section>
      </template>
    </main>

    <RaidResultModal
      :raid="raidsStore.pendingResultRaid"
      @close="raidsStore.dismissResultModal()"
      @view-details="handleViewResultDetails"
    />
  </div>
</template>

<script setup>
import copyIcon from "@/assets/icons/copy.svg"
import editIcon from "@/assets/icons/edit.svg"
import { getBossInfo } from "@/bosses"
import NavBar from "@/components/layout/NavBar.vue"
import SectionTabs from "@/components/layout/SectionTabs.vue"
import BossRaidCard from "@/components/raids/BossRaidCard.vue"
import RaidResultModal from "@/components/raids/RaidResultModal.vue"
import TaskCard from "@/components/tasks/TaskCard.vue"
import MemberRow from "@/components/teams/MemberRow.vue"
import CompactButton from "@/components/ui/CompactButton.vue"
import EmptyState from "@/components/ui/EmptyState.vue"
import RaidResultBadge from "@/components/ui/RaidResultBadge.vue"
import SkeletonBlock from "@/components/ui/SkeletonBlock.vue"
import { Roles, TaskStatus } from "@/constants"
import { useAuthStore } from "@/stores/auth"
import { useRaidsStore } from "@/stores/raids"
import { useTasksStore } from "@/stores/tasks"
import { useTeamsStore } from "@/stores/teams"
import { formatShortDate, pluralize } from "@/utils/format"

import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue"
import { useRoute, useRouter } from "vue-router"

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const teamsStore = useTeamsStore()
const tasksStore = useTasksStore()
const raidsStore = useRaidsStore()

const POLL_INTERVAL_MS = 4000

const activeFilter = ref("mine")
const errorMessage = ref("")
const actionError = ref("")
const busyTaskID = ref(null)
const isCodeCopied = ref(false)
const damagePopups = ref([])
let copyTimerID = null
let pollTimerID = null
let isPolling = false
let nextPopupID = 1
const popupTimers = new Map()

const teamID = computed(() => String(route.params.teamID))

const activeTab = computed({
  get: () => (route.query.tab === "party" ? "party" : "tasks"),
  set: (tab) => {
    router.replace({
      name: "team",
      params: { teamID: teamID.value },
      query: tab === "party" ? { tab: "party" } : {},
    })
  },
})

const activeRaid = computed(() => raidsStore.activeRaid)
const isAdmin = computed(() => teamsStore.currentTeam?.role === Roles.Admin)
const maxClaimedTasks = computed(() => teamsStore.currentTeam?.maxClaimedTasks ?? 3)
const isAtClaimLimit = computed(() => tasksStore.mineTasks.length >= maxClaimedTasks.value)
const membersCountLabel = computed(() => pluralize(teamsStore.members.length, "member"))
const maxTasksLabel = computed(() => `Max ${pluralize(maxClaimedTasks.value, "task")}`)

const isCurrentUserTired = computed(() => raidsStore.isUserTired(authStore.user?.id ?? null))

const raidMemberStats = computed(() => raidsStore.memberStatsMap())

const memberNames = computed(() => {
  const map = new Map()
  for (const member of teamsStore.members) {
    map.set(member.id, member.name)
  }

  return map
})

const claimedCounts = computed(() => {
  const counts = new Map()
  for (const task of tasksStore.tasks) {
    if (task.status === TaskStatus.Claimed && task.assigneeID != null) {
      counts.set(task.assigneeID, (counts.get(task.assigneeID) ?? 0) + 1)
    }
  }

  return counts
})

const visibleTasks = computed(() => {
  if (activeFilter.value === "mine") {
    return tasksStore.mineTasks
  }
  if (activeFilter.value === "open") {
    return [...tasksStore.openTasks, ...tasksStore.otherClaimedTasks]
  }

  return tasksStore.doneTasks
})

const emptyStateCopy = computed(() => {
  if (tasksStore.tasks.length === 0) {
    return {
      title: "No tasks yet",
      description: "Add tasks with + Task to build the board and start your first raid.",
    }
  }
  if (activeFilter.value === "mine") {
    return {
      title: "No claimed tasks",
      description: "Claim a task from Open to get started.",
    }
  }
  if (activeFilter.value === "open") {
    return {
      title: "No open tasks",
      description: "All tasks are already claimed or completed.",
    }
  }

  return {
    title: "No completed tasks yet",
    description: "Complete your claimed tasks to see them here.",
  }
})

function memberNameByID(userID) {
  if (userID == null) {
    return ""
  }

  return memberNames.value.get(userID) || ""
}

function claimedCountByUser(userID) {
  return claimedCounts.value.get(userID) ?? 0
}

function memberDamageByID(userID) {
  return raidMemberStats.value.get(userID)?.damage ?? 0
}

function memberTiredByID(userID) {
  return Boolean(raidMemberStats.value.get(userID)?.isTired)
}

async function loadData() {
  errorMessage.value = ""
  actionError.value = ""

  try {
    await Promise.all([
      teamsStore.loadTeam(teamID.value),
      tasksStore.loadTasks(teamID.value),
      raidsStore.loadTeamRaids(teamID.value),
    ])
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : "Failed to load team"
  }
}

function handleStartRaid() {
  router.push({ name: "raid-create", params: { teamID: teamID.value } })
}

function handleOpenRaidDetail(raid) {
  router.push({
    name: "raid-detail",
    params: { teamID: teamID.value, raidID: raid.id },
  })
}

function handleViewResultDetails(raid) {
  raidsStore.dismissResultModal()
  handleOpenRaidDetail(raid)
}

async function handleCopyInviteCode() {
  const code = teamsStore.currentTeam?.inviteCode
  if (!code) {
    return
  }

  try {
    await navigator.clipboard.writeText(code)
    isCodeCopied.value = true
    clearTimeout(copyTimerID)
    copyTimerID = setTimeout(() => {
      isCodeCopied.value = false
    }, 1500)
  } catch {
    errorMessage.value = "Failed to copy invite code"
  }
}

function handleEditTask(task) {
  router.push({
    name: "task-edit",
    params: { teamID: teamID.value, taskID: task.id },
  })
}

async function runTaskAction(task, action) {
  actionError.value = ""
  busyTaskID.value = task.id

  try {
    await action()
  } catch (error) {
    actionError.value = error instanceof Error ? error.message : "Task action failed"
  } finally {
    busyTaskID.value = null
  }
}

function handleClaimTask(task) {
  return runTaskAction(task, () => tasksStore.claimTask(teamID.value, task.id))
}

function handleUnclaimTask(task) {
  return runTaskAction(task, () => tasksStore.unclaimTask(teamID.value, task.id))
}

function pushDamagePopup(damage, isTired) {
  const id = nextPopupID++
  damagePopups.value = [...damagePopups.value, { id, damage, isTired: Boolean(isTired) }]

  const timerID = setTimeout(() => {
    damagePopups.value = damagePopups.value.filter((item) => item.id !== id)
    popupTimers.delete(id)
  }, 1450)
  popupTimers.set(id, timerID)
}

function handleCompleteTask(task) {
  return runTaskAction(task, async () => {
    const result = await tasksStore.completeTask(teamID.value, task.id)
    if (result && result.damage > 0) {
      pushDamagePopup(result.damage, result.isTired)
    }
    await raidsStore.handleTaskCompleted(teamID.value, result)
  })
}

async function pollData() {
  if (isPolling || busyTaskID.value !== null || document.visibilityState === "hidden") {
    return
  }

  isPolling = true
  const currentID = teamID.value

  try {
    await Promise.all([
      teamsStore.loadTeam(currentID, { silent: true }),
      tasksStore.loadTasks(currentID, { silent: true }),
      raidsStore.loadTeamRaids(currentID, { silent: true }),
    ])
  } catch {
    // Keep current UI state on transient background polling errors
  } finally {
    isPolling = false
  }
}

function handleVisibilityChange() {
  if (document.visibilityState === "visible") {
    pollData()
  }
}

watch(teamID, loadData)

onMounted(() => {
  loadData()
  pollTimerID = setInterval(pollData, POLL_INTERVAL_MS)
  document.addEventListener("visibilitychange", handleVisibilityChange)
})

onBeforeUnmount(() => {
  clearTimeout(copyTimerID)
  clearInterval(pollTimerID)
  document.removeEventListener("visibilitychange", handleVisibilityChange)
  for (const timerID of popupTimers.values()) {
    clearTimeout(timerID)
  }
  popupTimers.clear()
})
</script>

<style scoped>
.team-content {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding-top: 14px;
}

.tasks-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.tasks-filters {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.filter-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 32px;
  padding: 0 10px;
  background-color: var(--color-main);
  border: 1px solid var(--color-focused);
  font-size: var(--text-xs);
  font-weight: 400;
  color: var(--color-text);
  white-space: nowrap;
}

.filter-pill--active {
  background-color: var(--color-focused);
  border-color: var(--color-accent);
  font-weight: 500;
}

.add-task-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 32px;
  padding: 0 12px;
  background-color: var(--color-accent);
  font-size: var(--text-xs);
  font-weight: 500;
  color: var(--color-accent-text);
  white-space: nowrap;
  flex-shrink: 0;
}

.add-task-btn:hover {
  opacity: 0.9;
}

.tasks-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.party-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}

.party-section__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.party-section__title {
  font-size: var(--text-md);
  font-weight: 500;
  color: var(--color-text);
}

.party-section__count {
  font-size: var(--text-sm);
  color: var(--color-text);
  opacity: 0.72;
}

.party-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  min-height: 64px;
  padding: 10px 16px;
  background-color: var(--color-main);
  border: 1px solid var(--color-focused);
}

.party-card__info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.party-card__title {
  font-size: var(--text-md);
  font-weight: 500;
  line-height: 1;
  color: var(--color-text);
}

.party-card__subtitle {
  font-size: var(--text-sm);
  line-height: 1;
  color: var(--color-text);
  opacity: var(--opacity-secondary);
}

.party-card__code {
  font-size: var(--text-sm);
  font-weight: 500;
  line-height: 1;
  color: var(--color-accent);
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.history-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  height: 46px;
  padding: 8px 16px;
  background-color: var(--color-main);
  border: 1px solid var(--color-focused);
  text-align: left;
}

.history-row:hover {
  border-color: var(--color-accent);
}

.history-row__info {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.history-row__boss {
  font-size: var(--text-md);
  font-weight: 500;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.history-row__date {
  font-size: var(--text-sm);
  color: var(--color-text);
  opacity: 0.72;
  white-space: nowrap;
}
</style>
