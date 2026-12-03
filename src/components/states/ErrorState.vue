<template>
  <v-sheet class="text-center py-12 px-4" color="transparent" role="alert">
    <v-icon class="mb-4" color="error" icon="mdi-alert-circle-outline" size="56" />
    <h2 class="text-h6 mb-2">{{ title }}</h2>
    <p class="text-body-2 text-medium-emphasis mb-6 mx-auto message">{{ message }}</p>
    <v-btn color="primary" prepend-icon="mdi-refresh" variant="flat" @click="emit('retry')">
      Retry
    </v-btn>
  </v-sheet>
</template>

<script lang="ts" setup>
/**
 * ErrorState shows a failed request and a Retry button.
 *
 * @example
 * <ErrorState :message="store.error" @retry="store.fetchRockets()" />
 */
withDefaults(
  defineProps<{
    message: string
    title?: string
  }>(),
  { title: 'Something went wrong' },
)

const emit = defineEmits<{ retry: [] }>()
</script>

<style scoped>
.message {
  max-width: 420px;
}
</style>
