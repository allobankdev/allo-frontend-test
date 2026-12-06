<template>
  <v-card
    variant="tonal"
    class="text-center pa-8"
  >
    <v-icon
      icon="mdi-rocket-outline"
      size="48"
      color="medium-emphasis"
    />

    <h3 class="text-h6 mt-3">
      {{ title }}
    </h3>

    <p class="text-body-2 text-medium-emphasis mt-2">
      {{ message }}
    </p>
  </v-card>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string;
    message?: string;
  }>(),
  {
    title: 'No rockets found',
    message: 'Try changing your search keyword.',
  },
);
</script>
