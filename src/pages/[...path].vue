<template>
  <v-container class="py-6" max-width="1180">
    <EmptyState
      icon="mdi-map-marker-question-outline"
      message="The page you are looking for does not exist."
      title="Page not found"
    >
      <v-btn to="/" variant="tonal">See all rockets</v-btn>
    </EmptyState>
  </v-container>
</template>

<script lang="ts" setup>
//
</script>
