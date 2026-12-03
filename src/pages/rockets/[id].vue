<template>
  <v-container class="py-8">
    <div class="mb-6">
      <v-btn
        prepend-icon="mdi-arrow-left"
        to="/"
        variant="text"
      >
        Back to Rockets
      </v-btn>
    </div>

    <AsyncStateView
      :error-message="store.detailError"
      error-title="Could not load rocket details"
      loading-text="Fetching rocket details..."
      :status="store.detailStatus"
      @retry="loadRocket"
    >
      <template #error-actions>
        <v-btn
          prepend-icon="mdi-arrow-left"
          to="/"
          variant="tonal"
        >
          Back to List
        </v-btn>
      </template>

      <v-card
        v-if="rocket"
        class="overflow-hidden"
        rounded="lg"
        variant="elevated"
      >
        <v-row no-gutters>
          <v-col
            cols="12"
            md="5"
          >
            <RocketImage
              :alt="rocketName"
              height="100%"
              :src="rocket.imageUrl"
              style="min-height: 320px;"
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
                  size="small"
                  variant="tonal"
                >
                  {{ rocket.active ? 'Active' : 'Retired' }}
                </v-chip>
                <v-chip
                  v-if="rocket.reusable !== null"
                  :color="rocket.reusable ? 'info' : 'default'"
                  size="small"
                  variant="tonal"
                >
                  {{ rocket.reusable ? 'Reusable' : 'Expendable' }}
                </v-chip>
              </div>

              <h1 class="text-h4 font-weight-bold mb-2">
                {{ rocketName }}
              </h1>

              <p
                v-if="rocket.manufacturerName"
                class="text-subtitle-2 text-medium-emphasis mb-5"
              >
                Manufactured by {{ rocket.manufacturerName }}
              </p>

              <p class="text-body-1 mb-6 rocket-detail-description">
                {{ rocketDescription }}
              </p>

              <v-divider class="mb-6" />

              <h2 class="text-subtitle-1 font-weight-bold mb-4">
                Key Specifications
              </h2>

              <v-row dense>
                <v-col
                  cols="12"
                  sm="4"
                >
                  <v-sheet
                    class="pa-4 fill-height"
                    rounded="md"
                    variant="tonal"
                  >
                    <div class="d-flex align-center ga-2 text-caption text-medium-emphasis mb-1">
                      <v-icon
                        color="primary"
                        icon="mdi-cash"
                        size="16"
                      />
                      <span>Cost per Launch</span>
                    </div>
                    <div class="text-subtitle-1 font-weight-bold">
                      {{ formattedLaunchCost }}
                    </div>
                  </v-sheet>
                </v-col>

                <v-col
                  cols="12"
                  sm="4"
                >
                  <v-sheet
                    class="pa-4 fill-height"
                    rounded="md"
                    variant="tonal"
                  >
                    <div class="d-flex align-center ga-2 text-caption text-medium-emphasis mb-1">
                      <v-icon
                        color="primary"
                        icon="mdi-earth"
                        size="16"
                      />
                      <span>Country</span>
                    </div>
                    <div class="text-subtitle-1 font-weight-bold">
                      {{ formattedCountry }}
                    </div>
                  </v-sheet>
                </v-col>

                <v-col
                  cols="12"
                  sm="4"
                >
                  <v-sheet
                    class="pa-4 fill-height"
                    rounded="md"
                    variant="tonal"
                  >
                    <div class="d-flex align-center ga-2 text-caption text-medium-emphasis mb-1">
                      <v-icon
                        color="primary"
                        icon="mdi-calendar-star"
                        size="16"
                      />
                      <span>First Flight</span>
                    </div>
                    <div class="text-subtitle-1 font-weight-bold">
                      {{ formattedFirstFlight }}
                    </div>
                  </v-sheet>
                </v-col>
              </v-row>

              <div
                v-if="additionalSpecs.length > 0"
                class="mt-6"
              >
                <h2 class="text-subtitle-1 font-weight-bold mb-3">
                  Additional Details
                </h2>
                <v-row dense>
                  <v-col
                    v-for="spec in additionalSpecs"
                    :key="spec.label"
                    cols="6"
                    sm="4"
                  >
                    <div class="text-caption text-medium-emphasis">
                      {{ spec.label }}
                    </div>
                    <div class="text-body-2 font-weight-medium">
                      {{ spec.value }}
                    </div>
                  </v-col>
                </v-row>
              </div>

              <div
                v-if="rocket.infoUrl || rocket.wikiUrl"
                class="d-flex flex-wrap ga-3 mt-6 pt-2"
              >
                <v-btn
                  v-if="rocket.infoUrl"
                  :href="rocket.infoUrl"
                  prepend-icon="mdi-open-in-new"
                  rel="noopener noreferrer"
                  size="small"
                  target="_blank"
                  variant="outlined"
                >
                  Official Info
                </v-btn>
                <v-btn
                  v-if="rocket.wikiUrl"
                  :href="rocket.wikiUrl"
                  prepend-icon="mdi-wikipedia"
                  rel="noopener noreferrer"
                  size="small"
                  target="_blank"
                  variant="outlined"
                >
                  Wikipedia
                </v-btn>
              </div>
            </div>
          </v-col>
        </v-row>
      </v-card>
    </AsyncStateView>
  </v-container>
</template>

<script lang="ts" setup>
  import { computed, onBeforeUnmount, onMounted, watch } from 'vue'
  import { useRoute } from 'vue-router'
  import AsyncStateView from '@/components/AsyncStateView.vue'
  import RocketImage from '@/components/RocketImage.vue'
  import { useRocketsStore } from '@/stores/rockets'
  import {
    formatCountry,
    formatDescription,
    formatFirstFlight,
    formatLaunchCost,
    formatRocketName,
  } from '@/utils/formatters'

  const route = useRoute()
  const store = useRocketsStore()

  const rocketId = computed<number>(() => {
    const rawId = 'id' in route.params ? route.params.id : ''
    const parsed = Number(Array.isArray(rawId) ? rawId[0] : rawId)
    return Number.isInteger(parsed) ? parsed : Number.NaN
  })

  const rocket = computed(() => store.selectedRocket)
  const rocketName = computed(() => (rocket.value ? formatRocketName(rocket.value) : ''))
  const rocketDescription = computed(() => formatDescription(rocket.value?.description))
  const formattedLaunchCost = computed(() => formatLaunchCost(rocket.value?.launchCost))
  const formattedCountry = computed(() => formatCountry(rocket.value?.country))
  const formattedFirstFlight = computed(() => formatFirstFlight(rocket.value?.firstFlight))

  const additionalSpecs = computed(() => {
    const current = rocket.value
    if (!current) {
      return []
    }
    const items: Array<{ label: string, value: string }> = []
    if (current.family) {
      items.push({ label: 'Family', value: current.family })
    }
    if (current.variant) {
      items.push({ label: 'Variant', value: current.variant })
    }
    if (current.length !== null) {
      items.push({ label: 'Height', value: `${current.length} m` })
    }
    if (current.diameter !== null) {
      items.push({ label: 'Diameter', value: `${current.diameter} m` })
    }
    if (current.totalLaunchCount !== null) {
      items.push({ label: 'Total Launches', value: String(current.totalLaunchCount) })
    }
    if (current.successfulLaunches !== null) {
      items.push({ label: 'Successful Launches', value: String(current.successfulLaunches) })
    }
    return items
  })

  function loadRocket (): void {
    store.fetchRocketById(rocketId.value)
  }

  onMounted(() => {
    loadRocket()
  })

  watch(rocketId, () => {
    loadRocket()
  })

  onBeforeUnmount(() => {
    store.abortDetailRequest()
  })
</script>

<style scoped>
.rocket-detail-description {
  line-height: 1.7;
}
</style>
