<template>
  <div class="stepper">
    <div class="stepper__field">
      <span class="stepper__label">{{ label }}</span>
      <div class="stepper__control">
        <button
          class="stepper__button"
          type="button"
          aria-label="Decrease"
          :disabled="modelValue <= min"
          @click="decrement"
        >
          <img :src="minusIcon" alt="" width="12" height="12" />
        </button>

        <div class="stepper__value" aria-live="polite">{{ modelValue }}</div>

        <button
          class="stepper__button"
          type="button"
          aria-label="Increase"
          :disabled="modelValue >= max"
          @click="increment"
        >
          <img :src="plusIcon" alt="" width="12" height="12" />
        </button>
      </div>
    </div>

    <p v-if="helper" class="stepper__helper">{{ helper }}</p>
  </div>
</template>

<script setup>
import minusIcon from "@/assets/icons/minus.svg"
import plusIcon from "@/assets/icons/plus.svg"

const props = defineProps({
  modelValue: {
    type: Number,
    required: true,
  },
  label: {
    type: String,
    required: true,
  },
  helper: {
    type: String,
    default: "",
  },
  min: {
    type: Number,
    default: 1,
  },
  max: {
    type: Number,
    default: 20,
  },
})

const emit = defineEmits(["update:modelValue"])

function decrement() {
  if (props.modelValue > props.min) {
    emit("update:modelValue", props.modelValue - 1)
  }
}

function increment() {
  if (props.modelValue < props.max) {
    emit("update:modelValue", props.modelValue + 1)
  }
}
</script>

<style scoped>
.stepper {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
}

.stepper__field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.stepper__label {
  font-size: var(--text-sm);
  line-height: 1.15;
  color: var(--color-text);
}

.stepper__control {
  display: flex;
  gap: 8px;
  height: 44px;
}

.stepper__button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  background-color: var(--color-main);
  border: 1px solid var(--color-focused);
  flex-shrink: 0;
}

.stepper__button:hover:not(:disabled) {
  background-color: var(--color-focused);
}

.stepper__button:disabled {
  opacity: 0.4;
}

.stepper__value {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 44px;
  background-color: var(--color-bg);
  border: 1px solid var(--color-focused);
  font-size: var(--text-lg);
  font-weight: 500;
  color: var(--color-text);
}

.stepper__helper {
  font-size: var(--text-sm);
  line-height: 1.15;
  color: var(--color-text);
  opacity: var(--opacity-muted);
}
</style>
