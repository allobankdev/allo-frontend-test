<template>
  <v-container class="py-8">
    <div class="mb-6">
      <v-btn
        color="secondary"
        prepend-icon="mdi-arrow-left"
        variant="tonal"
        @click="router.push('/')"
      >
        Back to Rocket List
      </v-btn>
    </div>

    <StateFeedback
      v-if="store.detailStatus === 'loading'"
      mode="loading"
      variant="detail"
    />

    <StateFeedback
      v-else-if="store.detailStatus === 'error'"
      :message="store.detailError"
      mode="error"
      title="Failed to load rocket details"
      @retry="loadCurrentRocket(true)"
    />

    <v-card
      v-else-if="rocket"
      class="rounded-lg overflow-hidden"
      color="surface"
      variant="outlined"
    >
      <v-row no-gutters>
        <v-col
          cols="12"
          md="5"
        >
          <div
            class="fill-height bg-surface-variant position-relative"
            style="min-height: 360px;"
          >
            <v-img
              v-if="rocket.imageUrl && !imageFailed"
              :alt="rocket.fullName"
              :src="rocket.imageUrl"
              class="fill-height"
              cover
              min-height="360"
              @error="imageFailed = true"
            >
              <template #placeholder>
                <div class="d-flex align-center justify-center fill-height">
                  <v-progress-circular
                    color="primary"
                    indeterminate
                    size="36"
                  />
                </div>
              </template>
            </v-img>

            <div
              v-else
              class="d-flex flex-column align-center justify-center fill-height pa-8 text-medium-emphasis"
              style="min-height: 360px;"
            >
              <v-icon
                class="mb-3"
                icon="mdi-rocket-outline"
                size="64"
              />
              <span class="text-body-2">No image available for this rocket</span>
            </div>

            <v-chip
              v-if="rocket.isCustom"
              class="position-absolute"
              color="success"
              size="small"
              style="top: 16px; left: 16px;"
              variant="flat"
            >
              Added Locally
            </v-chip>
          </div>
        </v-col>

        <v-col
          cols="12"
          md="7"
        >
          <div class="pa-6 pa-md-8">
            <div class="d-flex flex-wrap align-center justify-space-between ga-2 mb-3">
              <h1 class="text-h4 font-weight-bold">
                {{ rocket.fullName }}
              </h1>
              <v-chip
                color="primary"
                size="small"
                variant="tonal"
              >
                ID #{{ rocket.id }}
              </v-chip>
            </div>

            <p
              class="text-body-1 text-medium-emphasis mb-6"
              style="line-height: 1.7;"
            >
              {{ formatDescription(rocket.description) }}
            </p>

            <v-divider class="mb-6" />

            <h2 class="text-overline text-medium-emphasis mb-4">
              Technical & Launch Specifications
            </h2>

            <v-row dense>
              <v-col
                cols="12"
                sm="4"
              >
                <v-card
                  class="rounded-lg pa-4 h-100"
                  color="background"
                  variant="flat"
                >
                  <div class="d-flex align-center text-caption text-medium-emphasis mb-1">
                    <v-icon
                      class="mr-1"
                      color="primary"
                      icon="mdi-currency-usd"
                      size="16"
                    />
                    Cost per Launch
                  </div>
                  <div class="text-subtitle-1 font-weight-bold">
                    {{ formatLaunchCost(rocket.launchCost) }}
                  </div>
                </v-card>
              </v-col>

              <v-col
                cols="12"
                sm="4"
              >
                <v-card
                  class="rounded-lg pa-4 h-100"
                  color="background"
                  variant="flat"
                >
                  <div class="d-flex align-center text-caption text-medium-emphasis mb-1">
                    <v-icon
                      class="mr-1"
                      color="primary"
                      icon="mdi-earth"
                      size="16"
                    />
                    Country
                  </div>
                  <div class="text-subtitle-1 font-weight-bold">
                    {{ formatCountry(rocket.country) }}
                  </div>
                </v-card>
              </v-col>

              <v-col
                cols="12"
                sm="4"
              >
                <v-card
                  class="rounded-lg pa-4 h-100"
                  color="background"
                  variant="flat"
                >
                  <div class="d-flex align-center text-caption text-medium-emphasis mb-1">
                    <v-icon
                      class="mr-1"
                      color="primary"
                      icon="mdi-calendar-star"
                      size="16"
                    />
                    First Flight
                  </div>
                  <div class="text-subtitle-1 font-weight-bold">
                    {{ formatMaidenFlight(rocket.maidenFlight) }}
                  </div>
                </v-card>
              </v-col>
            </v-row>
          </div>
        </v-col>
      </v-row>
    </v-card>
  </v-container>
</template>

<script lang="ts" setup>
  import { computed, onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import StateFeedback from '@/components/StateFeedback.vue'
  import { useRocketsStore } from '@/stores/rockets'
  import {
    formatCountry,
    formatDescription,
    formatLaunchCost,
    formatMaidenFlight,
  } from '@/utils/formatters'

  const route = useRoute('/rockets/[id]')
  const router = useRouter()
  const store = useRocketsStore()

  const imageFailed = ref(false)
  const rocket = computed(() => store.currentRocket)

  function loadCurrentRocket (force = false) {
    imageFailed.value = false
    const id = Number(route.params.id)
    store.loadRocketDetail(id, force)
  }

  onMounted(() => {
    loadCurrentRocket()
  })

  watch(
    () => route.params.id,
    () => {
      loadCurrentRocket()
    },
  )
</script>
