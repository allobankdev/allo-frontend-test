<script setup lang="ts">
import type { Rocket } from '@/types/rocket'
import { orFallback } from '@/utils/format'
import RocketImage from './RocketImage.vue'

defineProps<{ rocket: Rocket }>()
</script>

<template>
  <v-card
    :to="`/rockets/${rocket.id}`"
    height="100%"
  >
    <RocketImage
      :src="rocket.image_url"
      :alt="orFallback(rocket.full_name)"
    />
    <v-card-title>{{ orFallback(rocket.full_name) }}</v-card-title>
    <v-card-text>
      <p class="line-clamp">
        {{ orFallback(rocket.description) }}
      </p>
    </v-card-text>
  </v-card>
</template>

<style scoped>
.line-clamp {
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>