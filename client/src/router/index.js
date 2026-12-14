import { useAuthStore } from "@/stores/auth"
import HomeView from "@/views/HomeView.vue"
import LoginView from "@/views/LoginView.vue"
import RaidDetailView from "@/views/RaidDetailView.vue"
import RegisterView from "@/views/RegisterView.vue"
import StartRaidView from "@/views/StartRaidView.vue"
import TaskFormView from "@/views/TaskFormView.vue"
import TeamFormView from "@/views/TeamFormView.vue"
import TeamView from "@/views/TeamView.vue"

import { createRouter, createWebHistory } from "vue-router"

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "home",
      component: HomeView,
      meta: { requiresAuth: true },
    },
    {
      path: "/login",
      name: "login",
      component: LoginView,
      meta: { guestOnly: true },
    },
    {
      path: "/register",
      name: "register",
      component: RegisterView,
      meta: { guestOnly: true },
    },
    {
      path: "/teams/new",
      name: "team-create",
      component: TeamFormView,
      meta: { requiresAuth: true },
    },
    {
      path: "/teams/:teamID",
      name: "team",
      component: TeamView,
      meta: { requiresAuth: true },
    },
    {
      path: "/teams/:teamID/edit",
      name: "team-edit",
      component: TeamFormView,
      meta: { requiresAuth: true },
    },
    {
      path: "/teams/:teamID/tasks/new",
      name: "task-create",
      component: TaskFormView,
      meta: { requiresAuth: true },
    },
    {
      path: "/teams/:teamID/tasks/:taskID/edit",
      name: "task-edit",
      component: TaskFormView,
      meta: { requiresAuth: true },
    },
    {
      path: "/teams/:teamID/raids/new",
      name: "raid-create",
      component: StartRaidView,
      meta: { requiresAuth: true },
    },
    {
      path: "/teams/:teamID/raids/:raidID",
      name: "raid-detail",
      component: RaidDetailView,
      meta: { requiresAuth: true },
    },
  ],
})

router.beforeEach(async (to) => {
  const authStore = useAuthStore()
  await authStore.init()

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { name: "login", query: { redirect: to.fullPath } }
  }

  if (to.meta.guestOnly && authStore.isAuthenticated) {
    return { name: "home" }
  }
})

export default router
