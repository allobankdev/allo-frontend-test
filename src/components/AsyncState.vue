<template>
  <template v-if="status === 'loading' || status === 'idle'">
    <slot name="loading">
      <div class="d-flex justify-center py-12">
        <v-progress-circular
          aria-label="Loading"
          indeterminate
          size="48"
        />
      </div>
    </slot>
  </template>

  <v-alert
    v-else-if="status === 'error'"
    class="my-6"
    type="error"
    variant="tonal"
  >
    <div class="mb-3">
      {{ error || 'Something went wrong' }}
    </div>
    <v-btn
      prepend-icon="mdi-refresh"
      variant="flat"
      @click="emit('retry')"
    >
      Retry
    </v-btn>
  </v-alert>

  <slot v-else />
</template>

<script lang="ts" setup>
  import type { LoadStatus } from '@/types/rocket'

  defineProps<{
    status: LoadStatus
    error?: string | null
  }>()

  const emit = defineEmits<{ retry: [] }>()
</script>
