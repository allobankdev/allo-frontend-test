<template>
  <v-container class="py-12">
    <EmptyState
      :message="message"
      :title="title"
    >
      <v-btn
        color="primary"
        prepend-icon="mdi-arrow-left"
        to="/"
      >
        Back to all rockets
      </v-btn>
    </EmptyState>
  </v-container>
</template>

<script lang="ts" setup>
  import EmptyState from './EmptyState.vue'

  withDefaults(defineProps<{ title?: string, message?: string }>(), {
    title: 'Page not found',
    message: 'The page you are looking for does not exist.',
  })
</script>
