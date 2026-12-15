<template>
  <v-row dense>
    <v-col
      v-for="spec in specs"
      :key="spec.label"
      cols="12"
      sm="4"
    >
      <v-sheet
        border
        class="pa-4 h-100"
        rounded="lg"
      >
        <div class="d-flex align-center mb-2">
          <v-icon
            class="mr-2"
            color="primary"
            :icon="spec.icon"
            size="20"
          />
          <span class="text-caption text-uppercase text-medium-emphasis font-weight-medium">
            {{ spec.label }}
          </span>
        </div>
        <div class="text-subtitle-1 font-weight-bold">
          {{ spec.value }}
        </div>
      </v-sheet>
    </v-col>
  </v-row>
</template>

<script lang="ts" setup>
  import { computed } from 'vue'
  import type { Rocket } from '@/types/rocket'
  import { formatCountry, formatCurrencyUsd, formatMaidenFlight } from '@/utils/formatters'

  const props = defineProps<{
    rocket: Rocket
  }>()

  const specs = computed(() => [
    {
      label: 'Cost per Launch',
      value: formatCurrencyUsd(props.rocket.launchCost),
      icon: 'mdi-currency-usd',
    },
    {
      label: 'Country',
      value: formatCountry(props.rocket.countryCode),
      icon: 'mdi-earth',
    },
    {
      label: 'First Flight',
      value: formatMaidenFlight(props.rocket.maidenFlight),
      icon: 'mdi-calendar-star',
    },
  ])
</script>
