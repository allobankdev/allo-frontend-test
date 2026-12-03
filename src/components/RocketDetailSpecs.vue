<template>
  <div>
    <v-row class="mb-2">
      <v-col
        v-for="item in primarySpecs"
        :key="item.label"
        cols="12"
        sm="4"
      >
        <v-sheet
          border
          class="pa-4 h-100"
          color="surface-variant"
          rounded="lg"
        >
          <div class="d-flex align-center ga-2 mb-2 text-caption text-medium-emphasis">
            <v-icon
              color="primary"
              :icon="item.icon"
              size="18"
            />
            <span class="text-uppercase font-weight-medium">{{ item.label }}</span>
          </div>

          <div
            class="text-subtitle-1 font-weight-bold"
            :class="item.isMissing ? 'text-disabled font-italic' : 'text-high-emphasis'"
          >
            {{ item.value }}
          </div>
        </v-sheet>
      </v-col>
    </v-row>

    <div
      v-if="secondarySpecs.length > 0"
      class="mt-6"
    >
      <h3 class="text-subtitle-2 text-uppercase text-medium-emphasis font-weight-bold mb-3">
        Technical Overview
      </h3>

      <v-row dense>
        <v-col
          v-for="spec in secondarySpecs"
          :key="spec.label"
          cols="6"
          sm="3"
        >
          <v-sheet
            border
            class="pa-3 h-100"
            rounded="lg"
          >
            <div class="text-caption text-medium-emphasis mb-1">
              {{ spec.label }}
            </div>
            <div class="text-body-1 font-weight-semibold text-high-emphasis">
              {{ spec.value }}
            </div>
          </v-sheet>
        </v-col>
      </v-row>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { Rocket } from '@/types/rocket'
  import {
    formatCountry,
    formatFirstFlight,
    formatLaunchCost,
    formatMetric,
  } from '@/utils/formatters'

  interface Props {
    rocket: Rocket
  }

  const props = defineProps<Props>()

  const primarySpecs = computed(() => [
    {
      label: 'Cost per Launch',
      icon: 'mdi-currency-usd',
      value: formatLaunchCost(props.rocket.launchCost),
      isMissing: props.rocket.launchCost === null,
    },
    {
      label: 'Country',
      icon: 'mdi-earth',
      value: formatCountry(props.rocket.country),
      isMissing: !props.rocket.country,
    },
    {
      label: 'First Flight',
      icon: 'mdi-calendar-outline',
      value: formatFirstFlight(props.rocket.firstFlight),
      isMissing: !props.rocket.firstFlight,
    },
  ])

  const secondarySpecs = computed(() => {
    const items: Array<{ label: string; value: string }> = []

    if (props.rocket.length !== null) {
      items.push({ label: 'Height', value: formatMetric(props.rocket.length, 'm') })
    }
    if (props.rocket.diameter !== null) {
      items.push({ label: 'Diameter', value: formatMetric(props.rocket.diameter, 'm') })
    }
    if (props.rocket.launchMass !== null) {
      items.push({ label: 'Launch Mass', value: formatMetric(props.rocket.launchMass, 't') })
    }
    if (props.rocket.totalLaunchCount !== null) {
      items.push({ label: 'Total Launches', value: String(props.rocket.totalLaunchCount) })
    }

    return items
  })
</script>
