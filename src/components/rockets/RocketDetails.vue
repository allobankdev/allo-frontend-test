<template>
  <v-row>
    <v-col cols="12" md="6">
      <v-card rounded="lg">
        <RocketImage :alt="rocket.name" :aspect-ratio="4 / 3" :src="rocket.imageUrl" />
      </v-card>
    </v-col>

    <v-col cols="12" md="6">
      <RocketTags class="mb-3" :rocket="rocket" />

      <h1 class="text-h4 mb-4">{{ rocket.name }}</h1>
      <p
        class="text-body-1 mb-6"
        :class="{ 'font-italic text-medium-emphasis': !rocket.description }"
      >
        {{ rocket.description ?? 'No description available.' }}
      </p>

      <v-list bg-color="transparent" class="pa-0" density="comfortable">
        <v-list-item
          v-for="fact in facts"
          :key="fact.label"
          class="px-0"
          :prepend-icon="fact.icon"
          :subtitle="fact.label"
        >
          <v-list-item-title :class="{ 'text-medium-emphasis': fact.missing }">
            {{ fact.value }}
          </v-list-item-title>
        </v-list-item>
      </v-list>
    </v-col>
  </v-row>
</template>

<script lang="ts" setup>
/**
 * RocketDetails shows everything about one rocket: image, name, description,
 * cost per launch, country and first flight. Missing values show "Not available".
 *
 * @example
 * <RocketDetails v-if="rocket" :rocket="rocket" />
 */
import { computed } from 'vue'
import type { Rocket } from '@/types/rocket'
import { formatCost, formatDate, formatText } from '@/utils/format'

const props = defineProps<{ rocket: Rocket }>()

const facts = computed(() => [
  {
    label: 'Cost per launch',
    icon: 'mdi-cash',
    value: formatCost(props.rocket.costPerLaunch),
    missing: props.rocket.costPerLaunch === null,
  },
  {
    label: 'Country',
    icon: 'mdi-flag-outline',
    value: formatText(props.rocket.countryCode),
    missing: props.rocket.countryCode === null,
  },
  {
    label: 'First flight',
    icon: 'mdi-calendar-outline',
    value: formatDate(props.rocket.firstFlight),
    missing: props.rocket.firstFlight === null,
  },
])
</script>
