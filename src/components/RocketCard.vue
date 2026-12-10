<script setup lang="ts">
import type { Rocket } from '@/types/rocket'
import { PLACEHOLDER_IMAGE, handleImageError } from '@/utils/formatters'

defineProps<{
  rocket: Rocket
}>()
</script>

<template>
  <v-card
    class="rocket-card h-100"
    :to="`/rockets/${rocket.id}`"
    hover
  >
    <div class="rocket-card__image">
      <img
        :src="rocket.image_url || PLACEHOLDER_IMAGE"
        :alt="`${rocket.full_name} rocket`"
        loading="lazy"
        @error="handleImageError"
      >
      <v-chip
        v-if="rocket.isCustom"
        class="rocket-card__badge"
        color="primary"
        size="small"
        variant="flat"
      >
        Custom
      </v-chip>
    </div>

    <v-card-item>
      <v-card-title class="text-h6">
        {{ rocket.full_name }}
      </v-card-title>
    </v-card-item>

    <v-card-text class="text-body-2 text-medium-emphasis">
      <p class="rocket-card__description mb-0">
        {{ rocket.description?.trim() || 'No description available.' }}
      </p>
    </v-card-text>
  </v-card>
</template>
