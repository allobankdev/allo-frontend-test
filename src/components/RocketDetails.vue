<!-- Everything about one rocket: image, name, description and key facts. -->
<template>
  <v-card>
    <RocketImage
      :src="rocket.imageUrl"
      :alt="rocket.name"
      height="360"
    />

    <v-card-title class="text-h4 text-wrap pt-6">
      {{ rocket.name }}
    </v-card-title>

    <v-card-text>
      <p class="text-body-1 mb-6">
        {{ formatText(rocket.description) }}
      </p>

      <v-row>
        <v-col
          v-for="fact in facts"
          :key="fact.label"
          cols="12"
          sm="6"
          md="3"
        >
          <div class="d-flex align-center">
            <v-icon
              :icon="fact.icon"
              class="mr-3 text-medium-emphasis"
            />
            <div>
              <div class="text-caption text-medium-emphasis">
                {{ fact.label }}
              </div>
              <div class="text-subtitle-1">
                {{ fact.value }}
              </div>
            </div>
          </div>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script lang="ts" setup>
  import { computed } from 'vue'
  import { formatCost, formatDate, formatText } from '@/utils/format'
  import type { Rocket } from '@/types/rocket'

  const props = defineProps<{
    rocket: Rocket
  }>()

  const facts = computed(() => [
    { label: 'Cost per launch', value: formatCost(props.rocket.costPerLaunch), icon: 'mdi-cash' },
    { label: 'Country', value: formatText(props.rocket.country), icon: 'mdi-flag-outline' },
    { label: 'First flight', value: formatDate(props.rocket.firstFlight), icon: 'mdi-calendar' },
    { label: 'Family', value: formatText(props.rocket.family), icon: 'mdi-rocket-outline' },
  ])
</script>
