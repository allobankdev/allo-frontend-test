<template>
  <div class="d-flex flex-column align-center justify-center py-16 ga-4">
    <v-progress-circular
      indeterminate
      size="48"
    />
    <span>{{ message }}</span>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ message?: string }>(), { message: 'Loading...' })
</script>