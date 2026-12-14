<template>
  <article class="task-card">
    <div class="task-card__header">
      <h3 class="task-card__title">{{ task.title }}</h3>

      <CompactButton
        v-if="showEditButton"
        :icon="editIcon"
        label="Edit"
        @click="emit('edit', task)"
      />

      <img v-else-if="cardState === 'done'" :src="doneIcon" alt="Done" width="16" height="16" />
    </div>

    <div class="task-card__meta">
      <div class="task-card__tags">
        <DifficultyBadge :difficulty="task.difficulty" />
        <span v-if="task.category" class="task-card__category">{{ task.category }}</span>
      </div>

      <span v-if="cardState === 'claimed' && assigneeName" class="task-card__assignee">
        {{ assigneeName }}
      </span>

      <span v-else-if="cardState === 'done' && doneSummary" class="task-card__done-meta">
        {{ doneSummary }}
      </span>
    </div>

    <div
      v-if="cardState === 'open'"
      class="task-card__actions"
      :class="claimDisabled ? 'task-card__actions--between' : 'task-card__actions--end'"
    >
      <span v-if="claimDisabled" class="task-card__limit-hint">Claim limit reached</span>
      <button
        class="task-card__claim-btn"
        type="button"
        :disabled="busy || claimDisabled"
        @click="emit('claim', task)"
      >
        Claim
      </button>
    </div>

    <div v-else-if="cardState === 'mine'" class="task-card__actions task-card__actions--between">
      <button
        class="task-card__unclaim-btn"
        type="button"
        :disabled="busy"
        @click="emit('unclaim', task)"
      >
        Unclaim
      </button>

      <button
        class="task-card__complete-btn"
        type="button"
        :disabled="busy"
        @click="emit('complete', task)"
      >
        {{ completeLabel }}
      </button>
    </div>
  </article>
</template>

<script setup>
import doneIcon from "@/assets/icons/done.svg"
import editIcon from "@/assets/icons/edit.svg"
import CompactButton from "@/components/ui/CompactButton.vue"
import DifficultyBadge from "@/components/ui/DifficultyBadge.vue"
import { DifficultyBasePower, TaskStatus } from "@/constants"

import { computed } from "vue"

const props = defineProps({
  task: {
    type: Object,
    required: true,
  },
  currentUserID: {
    type: Number,
    default: null,
  },
  assigneeName: {
    type: String,
    default: "",
  },
  isAdmin: {
    type: Boolean,
    default: false,
  },
  hasActiveRaid: {
    type: Boolean,
    default: false,
  },
  expectedDamage: {
    type: Number,
    default: null,
  },
  claimDisabled: {
    type: Boolean,
    default: false,
  },
  busy: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(["edit", "claim", "unclaim", "complete"])

const cardState = computed(() => {
  if (props.task.status === TaskStatus.Done) {
    return "done"
  }
  if (props.task.status === TaskStatus.Open) {
    return "open"
  }
  if (props.task.assigneeID === props.currentUserID) {
    return "mine"
  }

  return "claimed"
})

const showEditButton = computed(
  () => props.isAdmin && (cardState.value === "open" || cardState.value === "mine"),
)

const completeLabel = computed(() => {
  if (!props.hasActiveRaid) {
    return "Complete"
  }

  const damage = props.expectedDamage ?? DifficultyBasePower[props.task.difficulty] ?? 0

  return `Complete (−${damage} HP)`
})

const doneSummary = computed(() => {
  const parts = []
  if (props.assigneeName) {
    parts.push(props.assigneeName)
  }
  if (props.task.damage != null) {
    parts.push(`−${props.task.damage} HP`)
  }

  return parts.join(" ~ ")
})
</script>

<style scoped>
.task-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  padding: 16px;
  background-color: var(--color-main);
  border: 1px solid var(--color-focused);
}

.task-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.task-card__title {
  flex: 1;
  min-width: 0;
  font-size: var(--text-md);
  font-weight: 500;
  color: var(--color-text);
  word-break: break-word;
}

.task-card__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.task-card__tags {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.task-card__category {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 24px;
  padding: 0 8px;
  background-color: var(--color-focused);
  font-size: var(--text-xs);
  color: var(--color-text);
}

.task-card__assignee {
  font-size: var(--text-sm);
  color: var(--color-success);
  white-space: nowrap;
}

.task-card__done-meta {
  font-size: var(--text-sm);
  color: var(--color-text);
  white-space: nowrap;
}

.task-card__actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.task-card__actions--end {
  justify-content: flex-end;
}

.task-card__actions--between {
  justify-content: space-between;
}

.task-card__limit-hint {
  font-size: var(--text-xs);
  color: var(--color-text);
  opacity: var(--opacity-muted);
}

.task-card__claim-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 38px;
  padding: 0 16px;
  background-color: var(--color-focused);
  border: 1px solid var(--color-accent);
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--color-text);
}

.task-card__unclaim-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  padding: 0 16px;
  background-color: var(--color-bg);
  border: 1px solid var(--color-focused);
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--color-text);
}

.task-card__complete-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 170px;
  height: 40px;
  padding: 0 16px;
  background-color: var(--color-success);
  font-size: var(--text-sm);
  font-weight: 500;
  color: var(--color-accent-text);
}

.task-card__claim-btn:hover:not(:disabled),
.task-card__unclaim-btn:hover:not(:disabled),
.task-card__complete-btn:hover:not(:disabled) {
  opacity: 0.9;
}

.task-card__claim-btn:disabled,
.task-card__unclaim-btn:disabled,
.task-card__complete-btn:disabled {
  opacity: var(--opacity-placeholder);
}
</style>
