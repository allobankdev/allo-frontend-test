<!--
  AsyncContent: the three UI states (Loading, Fail/Retry, Success) in one
  reusable wrapper. The default slot is only rendered on success.
-->
<template>
  <div
    v-if="status === 'loading' || status === 'idle'"
    class="d-flex flex-column align-center justify-center py-16 text-medium-emphasis"
    role="status"
    aria-live="polite"
    data-testid="async-loading"
  >
    <v-progress-circular
      indeterminate
      color="primary"
      size="48"
    />
    <p class="mt-4">
      {{ loadingText }}
    </p>
  </div>

  <div
    v-else-if="status === 'error'"
    class="d-flex justify-center py-12"
    data-testid="async-error"
  >
    <v-alert
      type="error"
      variant="tonal"
      max-width="560"
      :title="errorTitle"
      role="alert"
    >
      <p>{{ error ?? 'Something went wrong. Please try again.' }}</p>
      <template
        v-if="retryable"
        #append
      >
        <v-btn
          variant="flat"
          color="error"
          prepend-icon="mdi-refresh"
          data-testid="async-retry"
          @click="emit('retry')"
        >
          Retry
        </v-btn>
      </template>
      <slot name="error-actions" />
    </v-alert>
  </div>

  <slot v-else />
</template>

<script lang="ts" setup>
  import type { LoadStatus } from '@/stores/rockets'

  withDefaults(defineProps<{
    status: LoadStatus
    error?: string | null
    loadingText?: string
    errorTitle?: string
    /** Hide Retry when retrying cannot help (e.g. "not found"). */
    retryable?: boolean
  }>(), {
    error: null,
    loadingText: 'Loading…',
    errorTitle: 'Could not load data',
    retryable: true,
  })

  const emit = defineEmits<{ retry: [] }>()
</script>
