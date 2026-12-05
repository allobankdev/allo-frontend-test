<script lang="ts" setup>
import type { Rocket } from '@/types/rocket'

defineProps<{ rocket: Rocket }>()
</script>

<template>
  <v-card
    :to="`/rockets/${rocket.id}`"
    class="rocket-card"
    height="100%"
    hover
  >
    <RocketImage
      :src="rocket.imageUrl"
      :alt="rocket.name"
    />
    <v-card-title>{{ rocket.name }}</v-card-title>
    <v-card-text>
      <p
        v-if="rocket.description"
        class="rocket-card__desc"
      >
        {{ rocket.description }}
      </p>
      <p
        v-else
        class="text-medium-emphasis"
      >
        No description available.
      </p>
    </v-card-text>
  </v-card>
</template>

<style scoped>
.rocket-card__desc {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>