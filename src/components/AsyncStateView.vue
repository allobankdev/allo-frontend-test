<template>
  <div
    v-if="status === 'loading'"
    class="py-12 d-flex flex-column align-center justify-center text-center"
  >
    <v-progress-circular
      class="mb-4"
      color="primary"
      indeterminate
      size="48"
      width="4"
    />
    <p class="text-body-1 text-medium-emphasis">
      {{ loadingText }}
    </p>
  </div>

  <v-card
    v-else-if="status === 'error'"
    class="mx-auto my-8 pa-6 text-center"
    max-width="520"
    variant="tonal"
  >
    <v-icon
      class="mb-3"
      color="error"
      icon="mdi-alert-circle-outline"
      size="48"
    />
    <h2 class="text-h6 font-weight-bold mb-2">
      {{ errorTitle }}
    </h2>
    <p class="text-body-2 text-medium-emphasis mb-5">
      {{ errorMessage || 'Something went wrong while fetching data from the server.' }}
    </p>
    <div class="d-flex justify-center flex-wrap ga-3">
      <v-btn
        color="primary"
        prepend-icon="mdi-refresh"
        variant="flat"
        @click="$emit('retry')"
      >
        Retry
      </v-btn>
      <slot name="error-actions" />
    </div>
  </v-card>

  <slot v-else />
</template>

<script lang="ts" setup>
  import type { AsyncStatus } from '@/types/rocket'

  withDefaults(defineProps<{
    status: AsyncStatus
    errorMessage?: string | null
    loadingText?: string
    errorTitle?: string
  }>(), {
    errorMessage: null,
    loadingText: 'Loading rocket data...',
    errorTitle: 'Failed to load data',
  })

  defineEmits<{
    retry: []
  }>()
</script>
