<template>
  <v-alert
    type="error"
    variant="tonal"
    border="start"
    class="my-4"
  >
    <div class="d-flex flex-column flex-sm-row align-sm-center justify-space-between ga-3">
      <span>{{ message }}</span>

      <v-btn
        color="error"
        variant="outlined"
        size="small"
        @click="$emit('retry')"
      >
        Retry
      </v-btn>
    </div>
  </v-alert>
</template>

<script setup lang="ts">
defineProps<{
  message: string;
}>();

defineEmits<{
  retry: [];
}>();
</script>
