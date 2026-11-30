<template>
  <v-card
    :to="`/rockets/${rocket.id}`"
    height="100%"
  >
    <RocketImage
      :src="rocket.imageUrl"
      :alt="rocket.name"
      :height="180"
    />
    <v-card-title class="d-flex align-center ga-2">
      <span class="text-wrap">{{ rocket.name }}</span>
      <v-chip
        v-if="rocket.isLocal"
        size="x-small"
        color="primary"
      >
        Added
      </v-chip>
    </v-card-title>
    <v-card-text class="description">
      {{ formatText(rocket.description, 'No description available.') }}
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import type { Rocket } from '@/types/rocket'
import { formatText } from '@/utils/format'

defineProps<{ rocket: Rocket }>()
</script>

<style scoped>
.description {
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>