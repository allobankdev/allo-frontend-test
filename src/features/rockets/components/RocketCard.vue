<template>
  <v-card
    class="rocket-card h-100 d-flex flex-column"
    :to="`/rockets/${rocket.id}`"
  >
    <RocketImage
      :alt="rocket.name"
      :src="rocket.imageUrl"
    />

    <v-card-item>
      <v-card-title class="text-wrap">
        {{ rocket.name }}
      </v-card-title>
      <template #append>
        <v-chip
          v-if="rocket.isUserAdded"
          color="secondary"
          label
          size="small"
        >
          Added
        </v-chip>
      </template>
    </v-card-item>

    <v-card-text class="text-medium-emphasis">
      <p class="description">
        {{ rocket.description }}
      </p>
    </v-card-text>
  </v-card>
</template>

<script lang="ts" setup>
  import type { Rocket } from '../types'
  import RocketImage from './RocketImage.vue'

  defineProps<{ rocket: Rocket }>()
</script>

<style scoped>
.rocket-card {
  transition: border-color 0.15s ease, transform 0.15s ease;
}

.rocket-card:hover,
.rocket-card:focus-visible {
  border-color: rgb(var(--v-theme-primary));
  transform: translateY(-2px);
}

.description {
  margin: 0;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  overflow: hidden;
}

@media (prefers-reduced-motion: reduce) {
  .rocket-card {
    transition: none;
  }

  .rocket-card:hover,
  .rocket-card:focus-visible {
    transform: none;
  }
}
</style>
