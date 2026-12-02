<template>
  <div
    class="d-flex flex-column align-center justify-center text-center py-12 ga-3"
    role="alert"
  >
    <v-icon
      color="error"
      icon="mdi-alert-circle-outline"
      size="56"
    />
    <h2 class="text-h6">
      {{ title }}
    </h2>
    <p class="text-body-2 text-medium-emphasis state-text">
      {{ message }}
    </p>
    <v-btn
      color="primary"
      prepend-icon="mdi-refresh"
      @click="emit('retry')"
    >
      Retry
    </v-btn>
  </div>
</template>

<script lang="ts" setup>
  withDefaults(defineProps<{ title?: string, message?: string }>(), {
    title: 'Something went wrong',
    message: 'Please try again.',
  })

  const emit = defineEmits<{ retry: [] }>()
</script>

<style scoped>
.state-text {
  max-width: 420px;
}
</style>
