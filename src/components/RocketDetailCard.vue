<template>
  <v-card
    border
    elevation="0"
    rounded="lg"
  >
    <v-row no-gutters>
      <v-col
        cols="12"
        md="5"
      >
        <RocketImage
          :alt="rocket.fullName"
          height="100%"
          :src="rocket.imageUrl"
          style="min-height: 320px"
        />
      </v-col>

      <v-col
        cols="12"
        md="7"
      >
        <div class="pa-6 pa-md-8">
          <div class="d-flex flex-wrap align-center ga-2 mb-3">
            <v-chip
              v-if="rocket.isLocal"
              color="secondary"
              label
              size="small"
              variant="tonal"
            >
              Custom Rocket
            </v-chip>
            <v-chip
              v-if="rocket.active !== null"
              :color="rocket.active ? 'success' : 'default'"
              label
              size="small"
              variant="tonal"
            >
              {{ rocket.active ? 'Active' : 'Retired' }}
            </v-chip>
            <v-chip
              v-if="rocket.reusable !== null"
              color="info"
              label
              size="small"
              variant="tonal"
            >
              {{ rocket.reusable ? 'Reusable' : 'Expendable' }}
            </v-chip>
          </div>

          <h1 class="text-h4 font-weight-bold mb-4">
            {{ rocket.fullName }}
          </h1>

          <p
            class="text-body-1 mb-6"
            :class="hasDescription ? 'text-high-emphasis' : 'text-medium-emphasis font-italic'"
          >
            {{ formattedDescription }}
          </p>

          <v-divider class="mb-6" />

          <v-row>
            <v-col
              cols="12"
              sm="4"
            >
              <div class="text-overline text-medium-emphasis">
                Cost per Launch
              </div>
              <div class="text-h6 font-weight-semibold d-flex align-center ga-1">
                <v-icon
                  color="primary"
                  icon="mdi-cash"
                  size="20"
                />
                <span>{{ formattedCost }}</span>
              </div>
            </v-col>

            <v-col
              cols="12"
              sm="4"
            >
              <div class="text-overline text-medium-emphasis">
                Country
              </div>
              <div class="text-h6 font-weight-semibold d-flex align-center ga-1">
                <v-icon
                  color="primary"
                  icon="mdi-earth"
                  size="20"
                />
                <span>{{ formattedCountry }}</span>
              </div>
            </v-col>

            <v-col
              cols="12"
              sm="4"
            >
              <div class="text-overline text-medium-emphasis">
                First Flight
              </div>
              <div class="text-h6 font-weight-semibold d-flex align-center ga-1">
                <v-icon
                  color="primary"
                  icon="mdi-calendar-star"
                  size="20"
                />
                <span>{{ formattedFirstFlight }}</span>
              </div>
            </v-col>
          </v-row>
        </div>
      </v-col>
    </v-row>
  </v-card>
</template>

<script lang="ts" setup>
  import { computed } from 'vue'
  import type { Rocket } from '@/types/rocket'
  import {
    formatCountry,
    formatDate,
    formatDescription,
    formatLaunchCost,
  } from '@/utils/formatters'

  const props = defineProps<{
    rocket: Rocket
  }>()

  const hasDescription = computed(() => Boolean(props.rocket.description?.trim()))
  const formattedDescription = computed(() => formatDescription(props.rocket.description))
  const formattedCost = computed(() => formatLaunchCost(props.rocket.launchCost))
  const formattedCountry = computed(() => formatCountry(props.rocket.countryCode))
  const formattedFirstFlight = computed(() => formatDate(props.rocket.maidenFlight))
</script>
