<template>
  <v-card class="d-flex flex-column h-100" hover :to="`/rockets/${rocket.id}`">
    <RocketImage :alt="rocket.name" :src="rocket.imageUrl" />

    <v-card-item>
      <v-card-title class="text-wrap">{{ rocket.name }}</v-card-title>
    </v-card-item>

    <v-card-text class="flex-grow-1">
      <p class="description" :class="{ 'font-italic': !rocket.description }">
        {{ rocket.description ?? 'No description available.' }}
      </p>
    </v-card-text>

    <RocketTags class="px-4 pb-4" :rocket="rocket" />
  </v-card>
</template>

<script lang="ts" setup>
/**
 * RocketCard shows one rocket in the list: image, name, a short description and tags.
 * Clicking it opens the rocket detail screen.
 *
 * @example
 * <RocketCard :rocket="rocket" />
 */
import type { Rocket } from '@/types/rocket'

defineProps<{ rocket: Rocket }>()
</script>

<style scoped>
.description {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  overflow: hidden;
}
</style>
