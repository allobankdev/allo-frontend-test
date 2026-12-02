<template>
  <div>
    <slot
      v-if="status === 'loading'"
      name="loading"
    >
      <LoadingState :label="loadingLabel" />
    </slot>

    <ErrorState
      v-else-if="status === 'error'"
      :message="errorMessage"
      @retry="emit('retry')"
    />

    <EmptyState
      v-else-if="status === 'empty'"
      :message="emptyMessage"
      :title="emptyTitle"
    >
      <slot name="empty-actions" />
    </EmptyState>

    <slot v-else />
  </div>
</template>

<script lang="ts" setup>
  import type { ViewStatus } from '@/shared/types'
  import EmptyState from './EmptyState.vue'
  import ErrorState from './ErrorState.vue'
  import LoadingState from './LoadingState.vue'

  withDefaults(defineProps<{
    status: ViewStatus
    loadingLabel?: string
    errorMessage?: string
    emptyTitle?: string
    emptyMessage?: string
  }>(), {
    loadingLabel: 'Loading...',
    errorMessage: 'Please try again.',
    emptyTitle: 'Nothing here yet',
    emptyMessage: '',
  })

  const emit = defineEmits<{ retry: [] }>()
</script>
