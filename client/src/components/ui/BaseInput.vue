<script setup>
import { useId } from "vue"

defineProps({
  modelValue: {
    type: String,
    default: "",
  },
  label: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    default: "text",
  },
  placeholder: {
    type: String,
    default: "",
  },
  autocomplete: {
    type: String,
    default: undefined,
  },
  required: {
    type: Boolean,
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  minlength: {
    type: Number,
    default: undefined,
  },
  maxlength: {
    type: Number,
    default: undefined,
  },
  helper: {
    type: String,
    default: "",
  },
  error: {
    type: String,
    default: "",
  },
})

const emit = defineEmits(["update:modelValue"])
const inputId = useId()
const messageId = `${inputId}-msg`

function onInput(event) {
  emit("update:modelValue", event.target.value)
}
</script>

<template>
  <div class="input-field">
    <label class="input-field__label" :for="inputId">{{ label }}</label>
    <div
      class="input-field__body"
      :class="{
        'input-field__body--error': Boolean(error),
        'input-field__body--has-action': Boolean($slots.action),
      }"
    >
      <input
        :id="inputId"
        class="input-field__control"
        :value="modelValue"
        :type="type"
        :placeholder="placeholder"
        :autocomplete="autocomplete"
        :required="required"
        :disabled="disabled"
        :minlength="minlength"
        :maxlength="maxlength"
        :aria-invalid="Boolean(error)"
        :aria-describedby="error || helper ? messageId : undefined"
        @input="onInput"
      />
      <div v-if="$slots.action" class="input-field__action">
        <slot name="action" />
      </div>
    </div>
    <p v-if="error" :id="messageId" class="input-field__error" role="alert">{{ error }}</p>
    <p v-else-if="helper" :id="messageId" class="input-field__helper">{{ helper }}</p>
  </div>
</template>

<style scoped>
.input-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
}

.input-field__label {
  font-size: var(--text-sm);
  font-weight: 400;
  line-height: 1.2;
  color: var(--color-text);
}

.input-field__body {
  position: relative;
  display: flex;
  align-items: center;
  height: 44px;
  background-color: var(--color-main);
  border: 1px solid var(--color-focused);
}

.input-field__body:focus-within {
  border-color: var(--color-accent);
}

.input-field__body--error {
  border-color: var(--color-danger);
}

.input-field__control {
  width: 100%;
  height: 100%;
  padding: 0 12px;
  background: transparent;
  border: none;
  outline: none;
  font-size: var(--text-sm);
  color: var(--color-text);
}

.input-field__body--has-action .input-field__control {
  padding-right: 44px;
}

.input-field__control::placeholder {
  color: var(--color-text);
  opacity: var(--opacity-placeholder);
}

.input-field__control:disabled {
  opacity: var(--opacity-placeholder);
  cursor: not-allowed;
}

.input-field__action {
  position: absolute;
  right: 5px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.input-field__helper {
  font-size: var(--text-sm);
  color: var(--color-text);
  opacity: var(--opacity-muted);
}

.input-field__error {
  font-size: var(--text-xs);
  color: var(--color-danger);
}
</style>
