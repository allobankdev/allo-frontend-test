<template>
  <v-container class="py-12">
    <EmptyState
      icon="mdi-map-marker-question-outline"
      message="The page you are looking for does not exist."
      title="Page not found"
    >
      <template #actions>
        <v-btn
          :to="{ name: '/' }"
          color="primary"
          variant="flat"
        >
          Go to rocket list
        </v-btn>
      </template>
    </EmptyState>
  </v-container>
</template>

<script setup lang="ts">
  import EmptyState from '@/components/common/EmptyState.vue'

  definePage({ meta: { title: 'Page not found' } })
</script>
