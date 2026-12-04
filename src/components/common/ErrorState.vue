<template>
  <v-empty-state
    :icon="icon"
    :title="title"
    :text="message ?? undefined"
    role="alert"
  >
    <template #actions>
      <slot name="actions">
        <v-btn
          v-if="retryable"
          color="primary"
          prepend-icon="mdi-refresh"
          variant="flat"
          @click="emit('retry')"
        >
          Retry
        </v-btn>
      </slot>
    </template>
  </v-empty-state>
</template>

<script setup lang="ts">
  withDefaults(defineProps<{
    title?: string
    message?: string | null
    icon?: string
    retryable?: boolean
  }>(), {
    title: 'Something went wrong',
    message: null,
    icon: 'mdi-alert-circle-outline',
    retryable: true,
  })

  const emit = defineEmits<{ retry: [] }>()
</script>
