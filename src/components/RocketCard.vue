<template>
  <v-card
    class="h-100 d-flex flex-column"
    rounded="lg"
    :to="`/rockets/${rocket.id}`"
  >
    <RocketImage
      :alt="rocket.name"
      class="flex-grow-0 flex-shrink-0"
      :height="200"
      :src="rocket.imageUrl"
    />
    <v-card-title class="text-wrap">
      {{ rocket.name }}
    </v-card-title>
    <v-card-text>
      <p class="rocket-card__description">
        {{ rocket.description ?? FALLBACK_TEXT.description }}
      </p>
    </v-card-text>
  </v-card>
</template>

<script lang="ts" setup>
  import { FALLBACK_TEXT } from '@/constants/fallback'
  import type { Rocket } from '@/types/rocket'

  defineProps<{
    rocket: Rocket
  }>()
</script>

<style scoped>
.rocket-card__description {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  overflow: hidden;
}
</style>
