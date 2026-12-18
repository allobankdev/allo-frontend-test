<script setup lang="ts">
defineProps<{ loading: boolean; error: string }>()
defineEmits<{ retry: [] }>()
</script>

<template>
  <div
    v-if="loading"
    class="d-flex justify-center py-12"
  >
    <v-progress-circular
      indeterminate
      size="48"
    />
  </div>

  <v-alert
    v-else-if="error"
    type="error"
    variant="tonal"
    title="Something went wrong"
  >
    {{ error }}
    <template #append>
      <v-btn
        variant="outlined"
        @click="$emit('retry')"
      >
        Retry
      </v-btn>
    </template>
  </v-alert>

  <slot v-else />
</template>