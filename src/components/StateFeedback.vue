<template>
  <div
    v-if="status === 'loading'"
    class="py-12 text-center"
  >
    <v-progress-circular
      color="primary"
      indeterminate
      size="52"
      width="4"
    />
    <p class="text-body-1 text-medium-emphasis mt-4">
      {{ loadingMessage }}
    </p>
  </div>

  <v-sheet
    v-else-if="status === 'error'"
    border
    class="pa-8 text-center mx-auto my-6"
    max-width="520"
    rounded="lg"
  >
    <v-icon
      color="error"
      icon="mdi-alert-circle-outline"
      size="52"
    />
    <h2 class="text-h6 font-weight-bold mt-3">
      Something went wrong
    </h2>
    <p class="text-body-2 text-medium-emphasis mt-2 mb-6">
      {{ errorMessage || 'Failed to load data from the API.' }}
    </p>
    <v-btn
      color="primary"
      prepend-icon="mdi-refresh"
      variant="flat"
      @click="emit('retry')"
    >
      Retry
    </v-btn>
  </v-sheet>

  <v-sheet
    v-else-if="status === 'empty'"
    border
    class="pa-8 text-center mx-auto my-6"
    max-width="520"
    rounded="lg"
  >
    <v-icon
      color="medium-emphasis"
      icon="mdi-rocket-outline"
      size="52"
    />
    <h2 class="text-h6 font-weight-bold mt-3">
      {{ emptyTitle }}
    </h2>
    <p class="text-body-2 text-medium-emphasis mt-2 mb-5">
      {{ emptyMessage }}
    </p>
    <v-btn
      v-if="emptyActionLabel"
      color="primary"
      variant="tonal"
      @click="emit('emptyAction')"
    >
      {{ emptyActionLabel }}
    </v-btn>
  </v-sheet>
</template>

<script lang="ts" setup>
  withDefaults(
    defineProps<{
      status: 'loading' | 'error' | 'empty'
      loadingMessage?: string
      errorMessage?: string | null
      emptyTitle?: string
      emptyMessage?: string
      emptyActionLabel?: string
    }>(),
    {
      loadingMessage: 'Loading rockets...',
      errorMessage: null,
      emptyTitle: 'No rockets found',
      emptyMessage: 'Try adjusting your search or filter criteria.',
      emptyActionLabel: '',
    },
  )

  const emit = defineEmits<{
    retry: []
    emptyAction: []
  }>()
</script>
