<script setup lang="ts">
defineProps<{
  message?: string;
}>();
</script>

<template>
  <div class="d-flex flex-column align-center justify-center py-16">
    <v-progress-circular indeterminate color="primary" size="56" width="5" />
    <p class="text-body-1 text-medium-emphasis mt-4">
      {{ message || "Loading SpaceX rockets..." }}
    </p>
  </div>
</template>
