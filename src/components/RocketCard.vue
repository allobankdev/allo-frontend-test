<template>
  <v-card
    class="h-100 d-flex flex-column"
    elevation="2"
    hover
    :to="`/rockets/${rocket.id}`"
  >
    <v-img
      v-if="rocket.image_url && !imageFailed"
      :src="rocket.image_url"
      :alt="rocket.full_name"
      height="200"
      cover
      @error="imageFailed = true"
    />
    <div
      v-else
      class="d-flex flex-column align-center justify-center bg-grey-lighten-3 text-grey-darken-1"
      style="height: 200px"
    >
      <v-icon icon="mdi-rocket-launch-outline" size="48" class="mb-2" />
      <span class="text-caption">No image available</span>
    </div>

    <v-card-title class="d-flex align-center justify-space-between ga-2">
      <span class="text-truncate">{{ rocket.full_name || 'Unnamed Rocket' }}</span>
      <v-chip
        v-if="rocket.isLocal"
        color="primary"
        size="x-small"
        variant="flat"
      >
        Custom
      </v-chip>
    </v-card-title>

    <v-card-text class="flex-grow-1">
      <p class="text-body-2 text-medium-emphasis rocket-description">
        {{ rocket.description || 'No description provided for this rocket.' }}
      </p>
    </v-card-text>

    <v-card-actions class="px-4 pb-4">
      <span class="text-primary text-button">View Details</span>
      <v-spacer />
      <v-icon icon="mdi-arrow-right" color="primary" size="small" />
    </v-card-actions>
  </v-card>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import type { Rocket } from '@/types/rocket'

defineProps<{
  rocket: Rocket
}>()

const imageFailed = ref(false)
</script>

<style scoped>
.rocket-description {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>