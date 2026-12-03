<template>
  <article>
    <v-row>
      <v-col
        cols="12"
        md="5"
      >
        <v-card
          class="overflow-hidden"
          variant="flat"
        >
          <RocketImage
            :alt="rocket.name"
            :aspect-ratio="3 / 4"
            :src="rocket.imageUrl"
          />
        </v-card>
      </v-col>

      <v-col
        cols="12"
        md="7"
      >
        <div class="d-flex flex-wrap align-center ga-2 mb-2">
          <v-chip
            v-if="rocket.isLocal"
            color="secondary"
            size="small"
            label
          >
            Added locally
          </v-chip>
          <v-chip
            v-else
            :color="STATUS_COLORS[status]"
            size="small"
            label
          >
            {{ statusLabel(status) }}
          </v-chip>
          <v-chip
            v-if="rocket.rocketType"
            prepend-icon="mdi-rocket-outline"
            size="small"
            label
          >
            {{ rocket.rocketType }}
          </v-chip>
        </div>

        <h1 class="text-h4 font-weight-bold mb-4">
          {{ rocket.name }}
        </h1>

        <p class="text-body-1 mb-6 rocket-detail__description">
          {{ rocket.description ?? 'No description available.' }}
        </p>

        <v-card variant="tonal">
          <v-list
            bg-color="transparent"
            lines="two"
          >
            <v-list-item
              v-for="fact in facts"
              :key="fact.label"
              :prepend-icon="fact.icon"
              :subtitle="fact.label"
            >
              <v-list-item-title :class="{ 'text-medium-emphasis': fact.missing }">
                <CountryFlag
                  v-if="fact.flagCode"
                  :code="fact.flagCode"
                  class="mr-2"
                />
                {{ fact.value }}
              </v-list-item-title>
            </v-list-item>
          </v-list>
        </v-card>
      </v-col>
    </v-row>
  </article>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import CountryFlag from '@/components/common/CountryFlag.vue'
  import RocketImage from '@/components/common/RocketImage.vue'
  import { formatCountry, formatCurrency, formatDate } from '@/utils/format'
  import { getRocketStatus, statusLabel } from '@/utils/rocketStatus'
  import type { Rocket, RocketStatus } from '@/types/rocket'

  const STATUS_COLORS: Record<RocketStatus, string | undefined> = {
    active: 'success',
    inactive: 'info',
    retired: undefined,
  }

  interface Fact {
    label: string
    icon: string
    value: string
    missing: boolean
    /** Shows a flag before the value. */
    flagCode?: string | null
  }

  const props = defineProps<{ rocket: Rocket }>()

  const status = computed(() => getRocketStatus(props.rocket))

  const facts = computed<Fact[]>(() => [
    {
      label: 'Cost per launch',
      icon: 'mdi-cash',
      value: formatCurrency(props.rocket.launchCost),
      missing: props.rocket.launchCost == null,
    },
    {
      label: 'Country',
      icon: 'mdi-earth',
      value: formatCountry(props.rocket.countryCode),
      missing: props.rocket.countryCode == null,
      flagCode: props.rocket.countryCode,
    },
    {
      label: 'First flight',
      icon: 'mdi-calendar',
      value: formatDate(props.rocket.firstFlight),
      missing: props.rocket.firstFlight == null,
    },
  ])
</script>

<style scoped>
.rocket-detail__description {
  white-space: pre-line;
}
</style>
