<template>
  <div
    class="d-flex flex-column align-center justify-center text-center py-12"
    role="status"
    aria-live="polite"
  >
    <v-progress-circular
      color="primary"
      indeterminate
      size="48"
    />
    <p class="text-body-1 text-medium-emphasis mt-4">
      {{ message }}
    </p>
  </div>
</template>

<script setup lang="ts">
  withDefaults(defineProps<{ message?: string }>(), {
    message: 'Loading…',
  })
</script>
