
<template>
  <v-card
    :to="`/rockets/${rocket.id}`"
    class="rocket-card h-100 d-flex flex-column"
    rounded="lg"
    hover
  >
    <div class="rocket-image-container">
      <v-img
        v-if="rocket.image_url"
        :src="rocket.image_url"
        :alt="rocket.full_name"
        height="210"
        cover
      >
        <template #error>
          <div class="rocket-image-fallback">
            <v-icon icon="mdi-rocket-outline" size="48" />
          </div>
        </template>
      </v-img>

      <div
        v-else
        class="rocket-image-fallback"
        style="height: 210px"
      >
        <v-icon icon="mdi-rocket-outline" size="48" />
      </div>
    </div>

    <v-card-item>
      <div class="d-flex align-center justify-space-between ga-2">
        <v-card-title class="text-wrap pl-0">
          {{ rocket.name }}
        </v-card-title>

        <v-chip
          v-if="rocket.isLocal"
          color="success"
          size="x-small"
          variant="tonal"
        >
          Local
        </v-chip>
      </div>

      <v-card-subtitle class="pl-0">
        {{ rocket.manufacturer?.name || 'Unknown manufacturer' }}
      </v-card-subtitle>
    </v-card-item>

    <v-card-text class="flex-grow-1">
      <p class="rocket-description">
        {{ rocket.description || 'No description available.' }}
      </p>
    </v-card-text>

    <v-card-actions class="mt-auto">
      <v-btn
        color="primary"
        variant="text"
        append-icon="mdi-arrow-right"
      >
        View details
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script setup lang="ts">
import type { Rocket } from '@/types/rocket';

defineProps<{
  rocket: Rocket;
}>();
</script>
