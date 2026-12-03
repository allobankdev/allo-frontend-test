<template>
  <v-empty-state
    :icon="icon"
    :title="title"
    :text="message"
  >
    <template #actions>
      <slot name="actions" />
    </template>
  </v-empty-state>
</template>

<script setup lang="ts">
  withDefaults(defineProps<{
    title?: string
    message?: string
    icon?: string
  }>(), {
    title: 'Nothing here',
    message: undefined,
    icon: 'mdi-magnify-remove-outline',
  })
</script>
