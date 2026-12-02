<script setup lang="ts">
    import type { Rocket } from '@/types/rocket'
    defineProps<{rocket: Rocket}>()
</script>

<template>
  <v-card :to="`/rockets/${rocket.id}`" hover class="d-flex flex-column h-100" elevation="2">
    <v-img
      v-if="rocket.image_url"
      :src="rocket.image_url"
      :alt="rocket.full_name"
      height="220"
      cover
      class="bg-grey-lighten-3"
    >
      <template #error>
        <div class="d-flex flex-column align-center justify-center fill-height bg-grey-lighten-3 text-medium-emphasis">
          <v-icon icon="mdi-rocket-launch-outline" size="48" />
          <span class="text-caption mt-1">Image unavailable</span>
        </div>
      </template>
    </v-img>

    <div
      v-else
      style="height: 220px"
      class="d-flex flex-column align-center justify-center bg-grey-lighten-3 text-medium-emphasis"
    >
      <v-icon icon="mdi-rocket-launch-outline" size="48" />
      <span class="text-caption mt-1">No image provided</span>
    </div>

    <v-card-title class="d-flex align-center justify-space-between">
      <span class="text-truncate">{{ rocket.full_name || 'Unnamed Rocket' }}</span>
      <v-chip v-if="rocket.isLocal" size="x-small" color="secondary" variant="flat" class="ml-2">Custom</v-chip>
    </v-card-title>

    <v-card-text class="flex-grow-1">
      <p class="text-body-2 text-medium-emphasis line-clamp-3">
        {{ rocket.description || 'No description available for this launch vehicle.' }}
      </p>
    </v-card-text>
  </v-card>
</template>

<style scoped>
  .line-clamp-3 {
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
</style>