<template>
  <div
    class="d-flex flex-column align-center justify-center py-16 text-medium-emphasis"
    role="status"
    aria-live="polite"
  >
    <v-progress-circular
      color="primary"
      indeterminate
      size="48"
    />
    <p class="mt-4">
      {{ message }}
    </p>
  </div>
</template>

<script lang="ts" setup>
  withDefaults(defineProps<{ message?: string }>(), {
    message: 'Loading…',
  })
</script>
