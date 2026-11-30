<template>
  <v-card
    class="rocket-card d-flex flex-column h-100"
    data-testid="rocket-card"
    hover
    rounded="lg"
    role="button"
    tabindex="0"
    variant="outlined"
    @click="emit('select', rocket)"
    @keydown.enter.prevent="emit('select', rocket)"
    @keydown.space.prevent="emit('select', rocket)"
  >
    <RocketImage
      :alt="rocketName"
      :height="200"
      :src="rocket.image_url"
    />

    <v-card-item class="pb-1">
      <div class="d-flex flex-wrap ga-1 mb-2">
        <v-chip
          v-if="rocketFamily"
          color="primary"
          label
          size="x-small"
          variant="tonal"
        >
          {{ rocketFamily }}
        </v-chip>
        <v-chip
          v-if="rocket.active !== null && rocket.active !== undefined"
          :color="rocket.active ? 'success' : 'secondary'"
          label
          size="x-small"
          variant="tonal"
        >
          {{ rocket.active ? 'Active' : 'Retired' }}
        </v-chip>
        <v-chip
          v-if="rocket.reusable"
          color="info"
          label
          size="x-small"
          variant="tonal"
        >
          Reusable
        </v-chip>
        <v-chip
          v-if="rocket.isCustom"
          color="warning"
          label
          size="x-small"
          variant="tonal"
        >
          Added locally
        </v-chip>
      </div>

      <v-card-title class="text-h6 font-weight-bold text-wrap pa-0">
        {{ rocketName }}
      </v-card-title>
    </v-card-item>

    <v-card-text class="text-body-2 text-medium-emphasis flex-grow-1 pt-2">
      {{ shortDescription }}
    </v-card-text>

    <v-divider />

    <v-card-actions class="px-4 py-3 justify-space-between">
      <span class="text-caption text-medium-emphasis">
        {{ firstFlightText }}
      </span>
      <span class="text-caption font-weight-medium text-primary d-inline-flex align-center ga-1">
        View Details
        <v-icon
          icon="mdi-arrow-right"
          size="16"
        />
      </span>
    </v-card-actions>
  </v-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Rocket } from '@/types/rocket'
import {
  formatFirstFlight,
  getRocketDescription,
  getRocketName,
  normalizeText,
  truncateText,
} from '@/utils/formatters'

const props = defineProps<{
  rocket: Rocket
}>()

const emit = defineEmits<{
  select: [rocket: Rocket]
}>()

const rocketName = computed(() => getRocketName(props.rocket))
const rocketFamily = computed(() => normalizeText(props.rocket.family))
const shortDescription = computed(() => truncateText(getRocketDescription(props.rocket), 145))
const firstFlightText = computed(() => {
  const formatted = formatFirstFlight(props.rocket.maiden_flight, '')
  return formatted ? `First flight: ${formatted}` : 'First flight: TBD'
})
</script>

<style scoped>
.rocket-card {
  cursor: pointer;
  transition: transform 0.18s ease, border-color 0.18s ease;
}

.rocket-card:hover,
.rocket-card:focus-visible {
  transform: translateY(-2px);
  border-color: rgb(var(--v-theme-primary));
}
</style>
