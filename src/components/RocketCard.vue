<template>
  <v-card
    border
    class="d-flex flex-column h-100 rocket-card"
    hover
    rounded="lg"
    :to="`/rockets/${rocket.id}`"
  >
    <RocketImage
      :alt="rocket.name"
      :aspect-ratio="4 / 3"
      :src="rocket.imageUrl"
    />

    <v-card-item>
      <div class="d-flex align-start justify-space-between ga-2">
        <v-card-title class="text-h6 font-weight-bold text-wrap pa-0">
          {{ rocket.name }}
        </v-card-title>
        <v-chip
          v-if="rocket.isLocal"
          color="secondary"
          label
          size="x-small"
          variant="tonal"
        >
          Custom
        </v-chip>
      </div>
    </v-card-item>

    <v-card-text class="flex-grow-1 pt-1">
      <p class="text-body-2 text-medium-emphasis rocket-card__description">
        {{ formattedDescription }}
      </p>
    </v-card-text>

    <v-divider />

    <v-card-actions class="px-4 py-3">
      <span class="text-caption font-weight-medium text-primary">
        View Details
      </span>
      <v-spacer />
      <v-icon
        color="primary"
        icon="mdi-arrow-right"
        size="18"
      />
    </v-card-actions>
  </v-card>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import RocketImage from '@/components/RocketImage.vue'
import type { Rocket } from '@/types/rocket'
import { formatDescription } from '@/utils/rocketFormatters'

const props = defineProps<{
  rocket: Rocket
}>()

const formattedDescription = computed(() =>
  formatDescription(props.rocket.description)
)
</script>

<style scoped>
.rocket-card__description {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
  line-height: 1.5;
}
</style>
