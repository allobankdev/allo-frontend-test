<template>
  <div class="d-flex flex-column align-center justify-center pa-10">
    <v-progress-circular
      indeterminate
      color="primary"
      size="48"
      width="4"
    />

    <p class="mt-4 text-medium-emphasis">
      {{ message }}
    </p>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    message?: string;
  }>(),
  {
    message: 'Loading...',
  },
);
</script>