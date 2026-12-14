<template>
  <div class="deadline-selector">
    <span class="deadline-selector__label">{{ label }}</span>
    <div class="deadline-selector__options" role="radiogroup" :aria-label="label">
      <button
        v-for="preset in DeadlinePresets"
        :key="preset.key"
        class="deadline-selector__option"
        :class="{ 'deadline-selector__option--selected': modelValue === preset.key }"
        type="button"
        role="radio"
        :aria-checked="modelValue === preset.key"
        @click="emit('update:modelValue', preset.key)"
      >
        {{ preset.label }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { DeadlinePresets } from "@/constants"

defineProps({
  modelValue: {
    type: String,
    default: "",
  },
  label: {
    type: String,
    default: "Duration",
  },
})

const emit = defineEmits(["update:modelValue"])
</script>

<style scoped>
.deadline-selector {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
}

.deadline-selector__label {
  font-size: var(--text-sm);
  line-height: 1.2;
  color: var(--color-text);
}

.deadline-selector__options {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  height: 44px;
}

.deadline-selector__option {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 0 4px;
  background-color: var(--color-main);
  border: 1px solid var(--color-focused);
  font-size: var(--text-xs);
  font-weight: 500;
  color: rgba(229, 233, 240, 0.65);
}

.deadline-selector__option--selected {
  background-color: var(--color-bg);
  border-color: var(--color-accent);
  color: var(--color-accent);
}
</style>
