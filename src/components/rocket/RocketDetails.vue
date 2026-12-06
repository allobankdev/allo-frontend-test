<template>
  <v-row>
    <v-col cols="12" md="6">
      <v-img
        v-if="rocket.image_url"
        :src="rocket.image_url"
        :alt="rocket.full_name"
        height="350"
        cover
        rounded="lg"
      >
        <template #error>
          <div class="rocket-image-fallback" style="height: 350px">
            <v-icon icon="mdi-rocket-outline" size="64" />
          </div>
        </template>
      </v-img>

      <div
        v-else
        class="rocket-image-fallback rounded-lg"
        style="height: 350px"
      >
        <v-icon icon="mdi-rocket-outline" size="64" />
      </div>
    </v-col>

    <v-col cols="12" md="6">
      <div class="d-flex align-center flex-wrap ga-2 mb-2">
        <h1 class="text-h4 font-weight-bold">
          {{ rocket.full_name || rocket.name }}
        </h1>

        <v-chip
          v-if="rocket.isLocal"
          color="success"
          variant="tonal"
          size="small"
        >
          Local
        </v-chip>
      </div>

      <p class="text-body-1 text-medium-emphasis mb-6">
        {{ rocket.description || 'No description available.' }}
      </p>

      <v-divider class="mb-4" />

      <div class="rocket-info-row">
        <span class="text-medium-emphasis">Launch cost: </span>
        <strong>{{ formattedCost }}</strong>
      </div>

      <v-divider />

      <div class="rocket-info-row">
        <span class="text-medium-emphasis">Country: </span>
        <strong>{{ country }}</strong>
      </div>

      <v-divider />

      <div class="rocket-info-row">
        <span class="text-medium-emphasis">First flight: </span>
        <strong>{{ firstFlight }}</strong>
      </div>

      <v-divider />

      <div class="rocket-info-row">
        <span class="text-medium-emphasis">Manufacturer: </span>
        <strong>
          {{ rocket.manufacturer?.name || 'Unknown' }}
        </strong>
      </div>
    </v-col>
  </v-row>
</template>

<script setup lang="ts">
import { computed } from 'vue';

import type { Rocket } from '@/types/rocket';

const props = defineProps<{
  rocket: Rocket;
}>();

const formattedCost = computed(() => {
  const cost = props.rocket.launch_cost;

  if (cost === null || cost === undefined) {
    return 'Not available';
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(cost);
});

const country = computed(() => {
  return (
    props.rocket.manufacturer?.country_code ||
    'Not available'
  );
});

const firstFlight = computed(() => {
  const date = props.rocket.maiden_flight;

  if (!date) {
    return 'Not available';
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(parsedDate);
});
</script>
