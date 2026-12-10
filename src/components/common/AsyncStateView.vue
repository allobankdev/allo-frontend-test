<script setup lang="ts">
import type { RequestStatus } from '@/types/rocket'

withDefaults(defineProps<{
  status: RequestStatus
  error?: string | null
  empty?: boolean
  retryLabel?: string
}>(), {
  error: null,
  empty: false,
  retryLabel: 'Retry',
})

const emit = defineEmits<{ retry: [] }>()
</script>

<template>
  <slot v-if="status === 'success' && !empty" />

  <slot
    v-else-if="status === 'success'"
    name="empty"
  >
    <v-sheet
      border
      rounded="lg"
      class="pa-8 text-center"
    >
      <p class="text-body-1 font-weight-medium mb-1">
        No results
      </p>
      <p class="text-body-2 text-medium-emphasis mb-0">
        Try a different search or reset the filters.
      </p>
    </v-sheet>
  </slot>

  <slot
    v-else-if="status === 'error'"
    name="error"
    :message="error"
    :retry="() => emit('retry')"
  >
    <v-alert
      type="error"
      variant="tonal"
    >
      <div class="d-flex flex-wrap align-center justify-space-between ga-3">
        <span>{{ error || 'Something went wrong.' }}</span>
        <v-btn
          color="error"
          size="small"
          variant="flat"
          @click="emit('retry')"
        >
          {{ retryLabel }}
        </v-btn>
      </div>
    </v-alert>
  </slot>

  <slot
    v-else
    name="loading"
  >
    <v-skeleton-loader type="image, article" />
  </slot>
</template>
