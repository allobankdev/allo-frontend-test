<template>
  <div class="state-container" role="alert">
    <v-icon color="error" size="56">mdi-alert-circle-outline</v-icon>
    <h2 class="text-h6">Something went wrong</h2>
    <p>{{ message }}</p>
    <v-btn color="primary" @click="$emit('retry')"><v-icon start>mdi-refresh</v-icon>Retry</v-btn>
  </div>
</template>

<script setup lang="ts">
defineProps<{ message: string }>()
defineEmits<{ retry: [] }>()
</script>

<style scoped>
.state-container { display: flex; min-height: 300px; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 24px; text-align: center; }
</style>
