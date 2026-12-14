<template>
  <div class="difficulty-selector">
    <span class="difficulty-selector__label">{{ label }}</span>
    <div class="difficulty-selector__options" role="radiogroup" :aria-label="label">
      <button
        v-for="level in DifficultyOrder"
        :key="level"
        class="difficulty-selector__option"
        :class="[
          modelValue === level ? `difficulty-selector__option--${level}` : '',
          { 'difficulty-selector__option--selected': modelValue === level },
        ]"
        type="button"
        role="radio"
        :aria-checked="modelValue === level"
        @click="emit('update:modelValue', level)"
      >
        {{ level.toUpperCase() }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { Difficulty, DifficultyOrder } from "@/constants"

defineProps({
  modelValue: {
    type: String,
    required: true,
    validator: (value) => Object.values(Difficulty).includes(value),
  },
  label: {
    type: String,
    default: "Difficulty",
  },
})

const emit = defineEmits(["update:modelValue"])
</script>

<style scoped>
.difficulty-selector {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
}

.difficulty-selector__label {
  font-size: var(--text-sm);
  line-height: 1.2;
  color: var(--color-text);
}

.difficulty-selector__options {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  height: 44px;
}

.difficulty-selector__option {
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

.difficulty-selector__option--selected {
  background-color: var(--color-bg);
  color: var(--color-text);
}

.difficulty-selector__option--trivial {
  border-color: var(--color-text);
  color: var(--color-text);
}

.difficulty-selector__option--easy {
  border-color: var(--color-success);
  color: var(--color-success);
}

.difficulty-selector__option--medium {
  border-color: var(--color-warning);
  color: var(--color-warning);
}

.difficulty-selector__option--hard {
  border-color: var(--color-danger);
  color: var(--color-danger);
}
</style>
