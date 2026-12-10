<!--
  Shows one of three UI states for data that loads from the API:
  a spinner while loading, an error with a Retry button, or the content (default slot).
-->
<template>
  <div
    v-if="status === 'idle' || status === 'loading'"
    class="d-flex flex-column align-center py-16"
  >
    <v-progress-circular
      indeterminate
      color="primary"
      size="48"
    />
    <p class="mt-4 text-medium-emphasis">
      {{ loadingText }}
    </p>
  </div>

  <v-alert
    v-else-if="status === 'error'"
    type="error"
    variant="tonal"
    class="my-8"
    :title="errorTitle"
    :text="error ?? undefined"
  >
    <template #append>
      <v-btn
        variant="outlined"
        prepend-icon="mdi-refresh"
        @click="emit('retry')"
      >
        Retry
      </v-btn>
    </template>
  </v-alert>

  <slot v-else />
</template>

<script lang="ts" setup>
  import type { LoadStatus } from '@/stores/rockets'

  withDefaults(defineProps<{
    status: LoadStatus
    error?: string | null
    loadingText?: string
    errorTitle?: string
  }>(), {
    error: null,
    loadingText: 'Loading…',
    errorTitle: 'Something went wrong',
  })

  const emit = defineEmits<{
    retry: []
  }>()
</script>
