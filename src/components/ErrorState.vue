<template>
  <v-card
    border
    class="mx-auto text-center pa-8 pa-sm-10"
    max-width="560"
    rounded="xl"
    variant="flat"
  >
    <v-avatar
      class="mb-4"
      color="error"
      size="64"
      variant="tonal"
    >
      <v-icon
        icon="mdi-alert-circle-outline"
        size="34"
      />
    </v-avatar>

    <h2 class="text-h6 font-weight-bold mb-2">
      {{ title }}
    </h2>

    <p class="text-body-2 text-medium-emphasis mb-6">
      {{ message }}
    </p>

    <div class="d-flex flex-wrap justify-center ga-3">
      <v-btn
        v-if="showRetry"
        color="primary"
        :loading="retrying"
        prepend-icon="mdi-refresh"
        variant="flat"
        @click="emit('retry')"
      >
        Retry
      </v-btn>

      <slot name="actions" />
    </div>
  </v-card>
</template>

<script setup lang="ts">
  interface Props {
    title?: string
    message: string
    showRetry?: boolean
    retrying?: boolean
  }

  withDefaults(defineProps<Props>(), {
    title: 'Something went wrong',
    showRetry: true,
    retrying: false,
  })

  const emit = defineEmits<{
    retry: []
  }>()
</script>
