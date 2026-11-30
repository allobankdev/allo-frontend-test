<template>
  <div
    class="d-flex flex-column align-center justify-center py-16 text-center"
    role="status"
    aria-live="polite"
  >
    <v-progress-circular
      color="primary"
      size="56"
      indeterminate
    />
    <p class="text-body-1 mt-4 text-medium-emphasis">
      {{ message }}
    </p>
  </div>
</template>

<script lang="ts" setup>
  withDefaults(defineProps<{
    message?: string
  }>(), {
    message: 'Loading...',
  })
</script>
