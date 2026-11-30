<template>
  <v-alert
    type="error"
    variant="tonal"
    title="Something went wrong"
  >
    <p class="mb-4">
      {{ message }}
    </p>
    <v-btn
      color="error"
      prepend-icon="mdi-refresh"
      @click="$emit('retry')"
    >
      Retry
    </v-btn>
  </v-alert>
</template>

<script setup lang="ts">
defineProps<{ message: string }>()
defineEmits<{ retry: [] }>()
</script>