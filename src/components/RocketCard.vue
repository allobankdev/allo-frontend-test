<!-- One rocket in the list: image, name and description. Opens the rocket's detail screen. -->
<template>
  <v-card
    :to="{ name: '/rockets/[id]', params: { id: rocket.id } }"
    class="h-100 d-flex flex-column"
  >
    <RocketImage
      :src="rocket.imageUrl"
      :alt="rocket.name"
      height="200"
    />

    <v-card-title class="text-wrap">
      {{ rocket.name }}
    </v-card-title>

    <v-card-text class="rocket-card__description">
      {{ formatText(rocket.description) }}
    </v-card-text>
  </v-card>
</template>

<script lang="ts" setup>
  import { formatText } from '@/utils/format'
  import type { Rocket } from '@/types/rocket'

  defineProps<{
    rocket: Rocket
  }>()
</script>

<style scoped>
  /* Keep cards the same size: show at most 4 lines of the description. */
  .rocket-card__description {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 4;
    line-clamp: 4;
    overflow: hidden;
  }
</style>
