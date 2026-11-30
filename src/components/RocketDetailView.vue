<template>
  <v-card
    class="overflow-hidden"
    data-testid="rocket-detail-card"
    rounded="lg"
    variant="outlined"
  >
    <v-row no-gutters>
      <v-col
        cols="12"
        md="5"
      >
        <RocketImage
          :alt="rocketName"
          :height="360"
          :src="rocket.image_url"
        />
      </v-col>

      <v-col
        cols="12"
        md="7"
      >
        <div class="pa-6 pa-md-8 d-flex flex-column h-100">
          <div class="d-flex flex-wrap ga-2 mb-3">
            <v-chip
              v-if="rocketFamily"
              color="primary"
              label
              size="small"
              variant="tonal"
            >
              {{ rocketFamily }}
            </v-chip>
            <v-chip
              v-if="rocket.active !== null && rocket.active !== undefined"
              :color="rocket.active ? 'success' : 'secondary'"
              label
              size="small"
              variant="tonal"
            >
              {{ rocket.active ? 'Active' : 'Retired' }}
            </v-chip>
            <v-chip
              v-if="rocket.reusable"
              color="info"
              label
              size="small"
              variant="tonal"
            >
              Reusable
            </v-chip>
            <v-chip
              v-if="rocket.isCustom"
              color="warning"
              label
              size="small"
              variant="tonal"
            >
              Added locally
            </v-chip>
          </div>

          <h1
            class="text-h4 font-weight-bold mb-3"
            data-testid="detail-name"
          >
            {{ rocketName }}
          </h1>

          <p
            class="text-body-1 text-medium-emphasis mb-6"
            data-testid="detail-description"
          >
            {{ rocketDescription }}
          </p>

          <v-row
            class="mb-4"
            dense
          >
            <v-col
              v-for="metric in requiredSpecs"
              :key="metric.label"
              cols="12"
              sm="4"
            >
              <v-sheet
                class="pa-4 rounded-lg border h-100"
                color="surface-variant"
              >
                <div class="d-flex align-center ga-2 text-caption text-medium-emphasis mb-1">
                  <v-icon
                    :icon="metric.icon"
                    size="16"
                  />
                  <span>{{ metric.label }}</span>
                </div>
                <div
                  class="text-subtitle-1 font-weight-bold"
                  :data-testid="metric.testId"
                >
                  {{ metric.value }}
                </div>
              </v-sheet>
            </v-col>
          </v-row>

          <v-divider
            v-if="extraSpecs.length > 0"
            class="my-4"
          />

          <div
            v-if="extraSpecs.length > 0"
            class="d-flex flex-wrap ga-6"
          >
            <div
              v-for="spec in extraSpecs"
              :key="spec.label"
            >
              <div class="text-caption text-medium-emphasis">
                {{ spec.label }}
              </div>
              <div class="text-body-2 font-weight-medium">
                {{ spec.value }}
              </div>
            </div>
          </div>

          <div
            v-if="safeWikiUrl"
            class="mt-6"
          >
            <v-btn
              append-icon="mdi-open-in-new"
              :href="safeWikiUrl"
              rel="noopener noreferrer"
              target="_blank"
              variant="tonal"
            >
              Read Wikipedia Entry
            </v-btn>
          </div>
        </div>
      </v-col>
    </v-row>
  </v-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Rocket } from '@/types/rocket'
import {
  formatCountryCode,
  formatFirstFlight,
  formatLaunchCost,
  getRocketDescription,
  getRocketImageUrl,
  getRocketName,
  normalizeText,
} from '@/utils/formatters'

const props = defineProps<{
  rocket: Rocket
}>()

const rocketName = computed(() => getRocketName(props.rocket))
const rocketDescription = computed(() => getRocketDescription(props.rocket))
const rocketFamily = computed(() => normalizeText(props.rocket.family))
const safeWikiUrl = computed(() => getRocketImageUrl(props.rocket.wiki_url))

const requiredSpecs = computed(() => [
  {
    label: 'Cost per Launch',
    value: formatLaunchCost(props.rocket.launch_cost),
    icon: 'mdi-currency-usd',
    testId: 'detail-cost',
  },
  {
    label: 'Country',
    value: formatCountryCode(props.rocket),
    icon: 'mdi-earth',
    testId: 'detail-country',
  },
  {
    label: 'First Flight',
    value: formatFirstFlight(props.rocket.maiden_flight),
    icon: 'mdi-calendar-outline',
    testId: 'detail-first-flight',
  },
])

const extraSpecs = computed(() => {
  const items: Array<{ label: string, value: string }> = []
  const variant = normalizeText(props.rocket.variant)
  if (variant) {
    items.push({ label: 'Variant', value: variant })
  }
  if (typeof props.rocket.length === 'number') {
    items.push({ label: 'Height', value: `${props.rocket.length} m` })
  }
  if (typeof props.rocket.diameter === 'number') {
    items.push({ label: 'Diameter', value: `${props.rocket.diameter} m` })
  }
  if (typeof props.rocket.leo_capacity === 'number') {
    items.push({ label: 'LEO Capacity', value: `${props.rocket.leo_capacity.toLocaleString('en-US')} kg` })
  }
  if (typeof props.rocket.total_launch_count === 'number') {
    items.push({ label: 'Total Launches', value: String(props.rocket.total_launch_count) })
  }
  return items
})
</script>
