<template>
  <div
    class="d-flex flex-column align-center justify-center text-center py-12 ga-4"
    role="status"
  >
    <v-progress-circular
      color="primary"
      indeterminate
      size="48"
    />
    <p class="text-body-1 text-medium-emphasis">
      {{ label }}
    </p>
  </div>
</template>

<script lang="ts" setup>
  withDefaults(defineProps<{ label?: string }>(), { label: 'Loading...' })
</script>
