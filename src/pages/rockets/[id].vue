<template>
  <section>
    <v-btn
      class="mb-6"
      prepend-icon="mdi-arrow-left"
      to="/"
      variant="text"
    >
      Back to rockets
    </v-btn>
    <v-card
      v-if="rocket"
      rounded="lg"
    >
      <RocketImage
        :alt="rocket.name"
        :height="360"
        :src="rocket.imageUrl"
      />
      <v-card-title class="text-h4 text-wrap pt-6">
        {{ rocket.name }}
      </v-card-title>
      <v-card-text>
        <p class="text-body-1 mb-6">
          {{ rocket.description ?? FALLBACK_TEXT.description }}
        </p>
        <v-list class="pa-0">
          <RocketInfoItem
            v-for="item in infoItems"
            :key="item.label"
            v-bind="item"
          />
        </v-list>
      </v-card-text>
    </v-card>
    <v-empty-state
      v-else
      headline="Rocket not found"
      icon="mdi-rocket-outline"
      text="The rocket you are looking for does not exist."
    />
  </section>
</template>

<script lang="ts" setup>
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'
  import { FALLBACK_TEXT } from '@/constants/fallback'
  import { useRocketStore } from '@/stores/rockets'
  import { formatCurrency, formatDate } from '@/utils/format'
  import type { RocketInfo } from '@/types/rocket'

  const route = useRoute('/rockets/[id]')
  const rocketStore = useRocketStore()

  const rocket = computed(() => rocketStore.getById(route.params.id))

  const infoItems = computed<RocketInfo[]>(() => {
    if (!rocket.value) {
      return []
    }

    const { costPerLaunch, country, firstFlight } = rocket.value

    return [
      {
        label: 'Cost per launch',
        icon: 'mdi-cash-multiple',
        value: costPerLaunch === null ? null : formatCurrency(costPerLaunch),
      },
      {
        label: 'Country',
        icon: 'mdi-flag-outline',
        value: country,
      },
      {
        label: 'First flight',
        icon: 'mdi-calendar-blank-outline',
        value: firstFlight === null ? null : formatDate(firstFlight),
      },
    ]
  })
</script>
