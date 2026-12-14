<template>
  <div class="page-shell">
    <NavBar
      type="root"
      title="Home"
      :username="authStore.user?.name || ''"
      @logout="handleLogout"
    />

    <main class="page-content home-content">
      <div class="home-actions">
        <BaseButton variant="primary" block @click="router.push({ name: 'team-create' })">
          + Create team
        </BaseButton>
        <BaseButton variant="secondary" block @click="isJoinModalOpen = true">
          Join by code
        </BaseButton>
      </div>

      <div class="home-section-header">
        <h1 class="home-section-header__title">My teams</h1>
        <span class="home-section-header__count">{{ sectionCountText }}</span>
      </div>

      <p v-if="errorMessage" class="form-error" role="alert">{{ errorMessage }}</p>

      <div
        v-else-if="teamsStore.isLoading && teamsStore.teams.length === 0"
        class="home-list"
        aria-busy="true"
        aria-label="Loading teams"
      >
        <SkeletonBlock height="156px" />
        <SkeletonBlock height="118px" />
      </div>

      <div v-else-if="teamsStore.teams.length > 0" class="home-list">
        <TeamCard v-for="team in teamsStore.teams" :key="team.id" :team="team" />
      </div>

      <EmptyState
        v-else
        title="No teams yet"
        description="Create a team for your household or join one with an invite code."
      />
    </main>

    <JoinTeamModal :open="isJoinModalOpen" @close="isJoinModalOpen = false" />
  </div>
</template>

<script setup>
import NavBar from "@/components/layout/NavBar.vue"
import JoinTeamModal from "@/components/teams/JoinTeamModal.vue"
import TeamCard from "@/components/teams/TeamCard.vue"
import BaseButton from "@/components/ui/BaseButton.vue"
import EmptyState from "@/components/ui/EmptyState.vue"
import SkeletonBlock from "@/components/ui/SkeletonBlock.vue"
import { useAuthStore } from "@/stores/auth"
import { useTeamsStore } from "@/stores/teams"
import { pluralize } from "@/utils/format"

import { computed, onMounted, ref } from "vue"
import { useRouter } from "vue-router"

const router = useRouter()
const authStore = useAuthStore()
const teamsStore = useTeamsStore()

const isJoinModalOpen = ref(false)
const errorMessage = ref("")

const sectionCountText = computed(() => {
  if (teamsStore.teams.length === 0) {
    return "0 teams"
  }
  if (teamsStore.activeRaidsCount > 0) {
    return pluralize(teamsStore.activeRaidsCount, "active raid")
  }

  return pluralize(teamsStore.teams.length, "team")
})

async function loadTeams() {
  errorMessage.value = ""

  try {
    await teamsStore.loadTeams()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : "Failed to load teams"
  }
}

async function handleLogout() {
  await authStore.logout()
  await router.push({ name: "login" })
}

onMounted(loadTeams)
</script>

<style scoped>
.home-content {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.home-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.home-section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.home-section-header__title {
  font-size: var(--text-md);
  font-weight: 500;
  color: var(--color-text);
}

.home-section-header__count {
  font-size: var(--text-sm);
  color: var(--color-text);
  opacity: 0.72;
}

.home-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
</style>
