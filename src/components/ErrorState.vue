<template>
  <v-empty-state
    headline="Something went wrong"
    icon="mdi-alert-circle-outline"
    :text="message ?? undefined"
  >
    <template #actions>
      <v-btn
        color="primary"
        prepend-icon="mdi-refresh"
        variant="flat"
        @click="emit('retry')"
      >
        Retry
      </v-btn>
    </template>
  </v-empty-state>
</template>

<script lang="ts" setup>
  defineProps<{
    message: string | null
  }>()

  const emit = defineEmits<{
    retry: []
  }>()
</script>
