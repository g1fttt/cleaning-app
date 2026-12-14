<template>
  <div class="page-shell">
    <NavBar
      type="detail"
      title="Raid details"
      :context="teamName"
      :role="teamRole"
      @back="handleBack"
    />

    <main class="page-content raid-detail-content">
      <p v-if="errorMessage" class="form-error" role="alert">{{ errorMessage }}</p>

      <div
        v-else-if="isLoading"
        class="raid-detail-skeleton"
        aria-busy="true"
        aria-label="Loading raid details"
      >
        <SkeletonBlock height="164px" />
        <SkeletonBlock height="64px" />
        <SkeletonBlock height="64px" />
        <SkeletonBlock height="78px" />
      </div>

      <EmptyState
        v-else-if="!raid"
        title="Raid not found"
        description="This raid is no longer available in the team history."
      />

      <template v-else>
        <RaidSummaryCard :raid="raid" :tasks-count="timeline.length" :member-count="memberCount" />

        <section class="raid-detail-section">
          <h2 class="raid-detail-section__title">Contributions</h2>

          <MemberRow
            v-for="member in contributions"
            :key="member.id"
            :name="member.name"
            :role="member.role"
            :subtitle="pluralize(member.tasksCount, 'task')"
            :damage="member.damage"
          />
        </section>

        <section class="raid-detail-section">
          <h2 class="raid-detail-section__title">Timeline</h2>

          <div class="timeline-events">
            <div class="timeline-milestone">
              <div class="timeline-milestone__rail" aria-hidden="true">
                <span class="timeline-milestone__line timeline-milestone__line--hidden" />
                <span
                  class="timeline-milestone__marker"
                  :class="
                    isWon ? 'timeline-milestone__marker--won' : 'timeline-milestone__marker--lost'
                  "
                />
                <span class="timeline-milestone__line" />
              </div>

              <div class="timeline-milestone__body">
                <span
                  class="timeline-milestone__label"
                  :class="
                    isWon ? 'timeline-milestone__label--won' : 'timeline-milestone__label--lost'
                  "
                >
                  {{ isWon ? "Boss defeated" : "Boss escaped" }}
                </span>
                <span v-if="!isWon && raid.finishedAt" class="timeline-milestone__time">
                  {{ formatDateTime(raid.finishedAt) }}
                </span>
              </div>
            </div>

            <ContributionRow v-for="event in timeline" :key="event.id" :event="event" />

            <div class="timeline-milestone">
              <div class="timeline-milestone__rail" aria-hidden="true">
                <span class="timeline-milestone__line" />
                <span class="timeline-milestone__marker timeline-milestone__marker--start" />
                <span class="timeline-milestone__line timeline-milestone__line--hidden" />
              </div>

              <div class="timeline-milestone__body">
                <span class="timeline-milestone__label timeline-milestone__label--start">
                  Raid started
                </span>
                <span class="timeline-milestone__time">{{ formatDateTime(raid.startedAt) }}</span>
              </div>
            </div>
          </div>
        </section>
      </template>
    </main>
  </div>
</template>

<script setup>
import NavBar from "@/components/layout/NavBar.vue"
import ContributionRow from "@/components/raids/ContributionRow.vue"
import RaidSummaryCard from "@/components/raids/RaidSummaryCard.vue"
import MemberRow from "@/components/teams/MemberRow.vue"
import EmptyState from "@/components/ui/EmptyState.vue"
import SkeletonBlock from "@/components/ui/SkeletonBlock.vue"
import { RaidStatus, Roles } from "@/constants"
import { useRaidsStore } from "@/stores/raids"
import { useTeamsStore } from "@/stores/teams"
import { formatDateTime, pluralize } from "@/utils/format"

import { computed, onMounted, ref } from "vue"
import { useRoute, useRouter } from "vue-router"

const route = useRoute()
const router = useRouter()
const teamsStore = useTeamsStore()
const raidsStore = useRaidsStore()

const teamID = computed(() => String(route.params.teamID))
const raidID = computed(() => String(route.params.raidID))

const isLoading = ref(false)
const errorMessage = ref("")

const raid = computed(() => raidsStore.currentRaidDetail)
const teamName = computed(() => teamsStore.currentTeam?.name || "")
const teamRole = computed(() => teamsStore.currentTeam?.role || Roles.Member)
const isWon = computed(() => raid.value?.status === RaidStatus.Won)
const timeline = computed(() => raid.value?.timeline ?? [])

const contributions = computed(() => raid.value?.contributions ?? [])

const memberCount = computed(() =>
  Math.max(1, raid.value?.memberCount ?? contributions.value.length),
)

function handleBack() {
  router.push({ name: "team", params: { teamID: teamID.value }, query: { tab: "party" } })
}

async function loadData() {
  isLoading.value = true
  errorMessage.value = ""

  try {
    await Promise.all([
      teamsStore.loadTeam(teamID.value),
      raidsStore.loadRaidDetail(teamID.value, raidID.value),
    ])
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : "Failed to load raid details"
  } finally {
    isLoading.value = false
  }
}

onMounted(loadData)
</script>

<style scoped>
.raid-detail-content {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding-top: 14px;
}

.raid-detail-skeleton {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.raid-detail-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}

.raid-detail-section__title {
  font-size: var(--text-md);
  font-weight: 500;
  color: var(--color-text);
}

.timeline-events {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.timeline-milestone {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 28px;
  width: 100%;
}

.timeline-milestone__rail {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 10px;
  height: 100%;
  flex-shrink: 0;
}

.timeline-milestone__line {
  flex: 1;
  width: 1px;
  background-color: var(--color-focused);
}

.timeline-milestone__line--hidden {
  opacity: 0;
}

.timeline-milestone__marker {
  width: 6px;
  height: 6px;
  flex-shrink: 0;
}

.timeline-milestone__marker--won {
  background-color: var(--color-success);
}

.timeline-milestone__marker--lost {
  background-color: var(--color-danger);
}

.timeline-milestone__marker--start {
  background-color: var(--color-accent);
}

.timeline-milestone__body {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
}

.timeline-milestone__label {
  font-size: var(--text-sm);
  font-weight: 500;
  line-height: 1;
}

.timeline-milestone__label--won {
  color: var(--color-success);
}

.timeline-milestone__label--lost {
  color: var(--color-danger);
}

.timeline-milestone__label--start {
  color: var(--color-accent);
}

.timeline-milestone__time {
  font-size: var(--text-xs);
  line-height: 1;
  color: var(--color-text);
  opacity: 0.65;
  white-space: nowrap;
}
</style>
