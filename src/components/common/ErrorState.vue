<template>
  <div
    class="d-flex flex-column align-center justify-center text-center py-16"
    role="alert"
  >
    <v-icon
      color="error"
      icon="mdi-alert-circle-outline"
      size="56"
    />
    <h2 class="text-h6 mt-4">
      {{ title }}
    </h2>
    <p class="text-medium-emphasis mt-1">
      {{ message }}
    </p>
    <v-btn
      class="mt-6"
      color="primary"
      prepend-icon="mdi-refresh"
      variant="flat"
      @click="emit('retry')"
    >
      Retry
    </v-btn>
  </div>
</template>

<script lang="ts" setup>
  withDefaults(defineProps<{ title?: string, message?: string | null }>(), {
    title: 'Something went wrong',
    message: 'Please try again.',
  })

  const emit = defineEmits<{ retry: [] }>()
</script>
