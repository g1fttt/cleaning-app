<template>
  <div class="section-tabs" role="tablist">
    <button
      class="section-tabs__tab"
      :class="{ 'section-tabs__tab--active': modelValue === 'tasks' }"
      type="button"
      role="tab"
      :aria-selected="modelValue === 'tasks'"
      @click="emit('update:modelValue', 'tasks')"
    >
      <span class="section-tabs__label">Tasks</span>
      <span class="section-tabs__indicator" />
    </button>

    <button
      class="section-tabs__tab"
      :class="{ 'section-tabs__tab--active': modelValue === 'party' }"
      type="button"
      role="tab"
      :aria-selected="modelValue === 'party'"
      @click="emit('update:modelValue', 'party')"
    >
      <span class="section-tabs__label">Party</span>
      <span class="section-tabs__indicator" />
    </button>
  </div>
</template>

<script setup>
defineProps({
  modelValue: {
    type: String,
    required: true,
    validator: (value) => ["tasks", "party"].includes(value),
  },
})

const emit = defineEmits(["update:modelValue"])
</script>

<style scoped>
.section-tabs {
  display: flex;
  width: 100%;
  height: 44px;
  background-color: var(--color-main);
}

.section-tabs__tab {
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.section-tabs__tab--active {
  background-color: var(--color-focused);
}

.section-tabs__label {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--text-md);
  font-weight: 400;
  color: var(--color-text);
}

.section-tabs__tab--active .section-tabs__label {
  font-weight: 500;
}

.section-tabs__indicator {
  height: 2px;
  width: 100%;
  background-color: transparent;
}

.section-tabs__tab--active .section-tabs__indicator {
  background-color: var(--color-accent);
}
</style>
