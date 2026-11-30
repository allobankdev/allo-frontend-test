<template>
  <div
    class="d-flex flex-column align-center justify-center py-16 text-center"
    role="alert"
  >
    <v-icon
      icon="mdi-alert-circle-outline"
      color="error"
      size="56"
    />
    <h2 class="text-h6 mt-4">
      {{ title }}
    </h2>
    <p class="text-body-2 text-medium-emphasis mt-1">
      {{ message }}
    </p>
    <div class="d-flex ga-2 mt-6">
      <slot name="actions" />
      <v-btn
        v-if="retryable"
        color="primary"
        prepend-icon="mdi-refresh"
        variant="flat"
        @click="emit('retry')"
      >
        Retry
      </v-btn>
    </div>
  </div>
</template>

<script lang="ts" setup>
  withDefaults(defineProps<{
    title?: string
    message?: string | null
    retryable?: boolean
  }>(), {
    title: 'Failed to load data',
    message: 'Something went wrong. Please try again.',
    retryable: true,
  })

  const emit = defineEmits<{
    retry: []
  }>()
</script>
