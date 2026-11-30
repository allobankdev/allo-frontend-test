<template>
  <v-container class="py-6">
    <EmptyState
      title="Page not found"
      message="The page you are looking for does not exist."
      icon="mdi-map-marker-question-outline"
    >
      <template #actions>
        <v-btn
          :to="{ name: '/' }"
          color="primary"
          variant="flat"
        >
          Back to rockets
        </v-btn>
      </template>
    </EmptyState>
  </v-container>
</template>

<script lang="ts" setup>
  import EmptyState from '@/components/states/EmptyState.vue'
</script>
