<script setup>
import { onMounted, ref } from "vue"

const health = ref()

onMounted(() => {
  fetch("/api/health").then(async (res) => {
    health.value = await res.json()
  })
})
</script>

<template>
  <p v-if="health">{{ health.status }}</p>
</template>

<style scoped></style>
