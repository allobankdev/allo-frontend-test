<template>
  <v-card
    border
    class="overflow-hidden"
    rounded="lg"
  >
    <v-row no-gutters>
      <v-col
        cols="12"
        md="5"
      >
        <RocketImage
          :alt="rocket.name"
          class="h-100 rocket-detail__image"
          height="100%"
          :src="rocket.imageUrl"
        />
      </v-col>

      <v-col
        cols="12"
        md="7"
      >
        <div class="pa-6 pa-md-8 d-flex flex-column h-100">
          <div class="d-flex flex-wrap align-center ga-3 mb-4">
            <h1 class="text-h4 font-weight-bold">
              {{ rocket.name }}
            </h1>
            <v-chip
              v-if="rocket.isLocal"
              color="secondary"
              label
              size="small"
              variant="tonal"
            >
              Custom Rocket
            </v-chip>
          </div>

          <p class="text-body-1 text-medium-emphasis mb-6 rocket-detail__description">
            {{ formattedDescription }}
          </p>

          <v-divider class="mb-6" />

          <v-row dense>
            <v-col
              v-for="metric in metrics"
              :key="metric.label"
              cols="12"
              sm="4"
            >
              <v-sheet
                border
                class="pa-4 h-100"
                rounded="md"
              >
                <div class="d-flex align-center ga-2 text-caption text-medium-emphasis mb-1">
                  <v-icon
                    color="primary"
                    :icon="metric.icon"
                    size="16"
                  />
                  <span>{{ metric.label }}</span>
                </div>
                <div class="text-subtitle-1 font-weight-bold">
                  {{ metric.value }}
                </div>
              </v-sheet>
            </v-col>
          </v-row>
        </div>
      </v-col>
    </v-row>
  </v-card>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import RocketImage from '@/components/RocketImage.vue'
import type { Rocket } from '@/types/rocket'
import {
  formatCountry,
  formatDescription,
  formatFirstFlight,
  formatLaunchCost,
} from '@/utils/rocketFormatters'

const props = defineProps<{
  rocket: Rocket
}>()

const formattedDescription = computed(() =>
  formatDescription(props.rocket.description)
)

const metrics = computed(() => [
  {
    label: 'Cost per Launch',
    value: formatLaunchCost(props.rocket.launchCost),
    icon: 'mdi-currency-usd',
  },
  {
    label: 'Country',
    value: formatCountry(props.rocket.country),
    icon: 'mdi-earth',
  },
  {
    label: 'First Flight',
    value: formatFirstFlight(props.rocket.firstFlight),
    icon: 'mdi-calendar-outline',
  },
])
</script>

<style scoped>
.rocket-detail__image {
  min-height: 260px;
}

.rocket-detail__description {
  line-height: 1.7;
  white-space: pre-line;
}
</style>
