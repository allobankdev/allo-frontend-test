<script setup lang="ts">
defineProps<{
  message: string;
}>();

defineEmits<{
  (e: "retry"): void;
}>();
</script>

<template>
  <v-card
    class="mx-auto my-8 pa-6 text-center"
    max-width="500"
    variant="outlined"
  >
    <v-icon
      icon="mdi-alert-circle-outline"
      color="error"
      size="48"
      class="mb-3"
    />
    <h3 class="text-h6 font-weight-bold mb-2">Failed to Load Data</h3>
    <p class="text-body-2 text-medium-emphasis mb-5">{{ message }}</p>
    <v-btn
      color="primary"
      prepend-icon="mdi-refresh"
      variant="elevated"
      @click="$emit('retry')"
    >
      Retry
    </v-btn>
  </v-card>
</template>
