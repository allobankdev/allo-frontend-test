    <script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useRocketStore } from '@/stores/rocketStore'

const route = useRoute()
const rocketStore = useRocketStore()

const {
  selectedRocket,
  detailLoading,
  detailError,
} = storeToRefs(rocketStore)

const rocketId = computed(() =>
  String(route.params.id ?? '')
)

const rocketName = computed(() =>
  selectedRocket.value?.full_name?.trim() ||
  selectedRocket.value?.name?.trim() ||
  'Unknown Rocket'
)

const launchCost = computed(() => {
  const cost = selectedRocket.value?.launch_cost

  if (
    cost === null ||
    cost === undefined ||
    String(cost).trim() === ''
  ) {
    return 'Not available'
  }

  const numericCost = Number(cost)

  if (!Number.isFinite(numericCost)) {
    return String(cost)
  }

  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 2,
  }).format(numericCost)
})

watch(
  rocketId,
  (id) => {
    void rocketStore.loadRocketDetail(id)
  },
  { immediate: true }
)

function retry() {
  void rocketStore.loadRocketDetail(rocketId.value)
}
</script>

<template>
  <div class="detail-page">
    <!-- Header -->
    <v-toolbar
      color="#0f172a"
      height="72"
    >
      <v-container class="d-flex align-center">
        <v-icon
          color="#7dd3fc"
          size="32"
          class="mr-3"
        >
          mdi-rocket-launch
        </v-icon>

        <span class="brand-title">
          SPACEX EXPLORER
        </span>
      </v-container>
    </v-toolbar>

    <v-container class="py-10">
      <!-- Back Button -->
      <v-btn
        to="/"
        variant="text"
        prepend-icon="mdi-arrow-left"
        color="primary"
        class="mb-8"
      >
        Back to Rockets
      </v-btn>

      <!-- Loading State -->
      <div
        v-if="detailLoading"
        class="text-center py-16"
        role="status"
      >
        <v-progress-circular
          indeterminate
          color="primary"
          size="60"
        />

        <p class="mt-4">
          Loading rocket details...
        </p>
      </div>

      <!-- Error State -->
      <v-alert
        v-else-if="detailError"
        type="error"
        variant="tonal"
        rounded="lg"
      >
        <h3 class="mb-2">
          Unable to load rocket details
        </h3>

        <p>{{ detailError }}</p>

        <v-btn
          color="error"
          variant="outlined"
          prepend-icon="mdi-refresh"
          class="mt-4"
          @click="retry"
        >
          Retry
        </v-btn>
      </v-alert>

      <!-- Success State -->
      <v-row v-else-if="selectedRocket">
        <!-- Rocket Image -->
        <v-col
          cols="12"
          md="5"
        >
          <v-card
            rounded="xl"
            elevation="2"
            class="overflow-hidden"
          >
            <v-img
              v-if="selectedRocket.image_url"
              :src="selectedRocket.image_url"
              :alt="rocketName"
              max-height="650"
              min-height="350"
              contain
            >
              <template #placeholder>
                <div class="image-placeholder">
                  <v-progress-circular
                    indeterminate
                    color="primary"
                  />
                </div>
              </template>

              <template #error>
                <div class="image-placeholder">
                  <v-icon size="80">
                    mdi-rocket-launch-outline
                  </v-icon>

                  <p>Image unavailable</p>
                </div>
              </template>
            </v-img>

            <div
              v-else
              class="image-placeholder"
            >
              <v-icon size="80">
                mdi-rocket-launch-outline
              </v-icon>

              <p>Image unavailable</p>
            </div>
          </v-card>
        </v-col>

        <!-- Rocket Information -->
        <v-col
          cols="12"
          md="7"
        >
          <p class="eyebrow mb-3">
            ROCKET DETAILS
          </p>

          <h1 class="rocket-name mb-4">
            {{ rocketName }}
          </h1>

          <v-chip
            color="primary"
            variant="tonal"
            prepend-icon="mdi-domain"
            class="mb-6"
          >
            {{
              selectedRocket.manufacturer?.name ||
                'Unknown manufacturer'
            }}
          </v-chip>

          <h3 class="mb-3">
            Overview
          </h3>

          <p class="description mb-8">
            {{
              selectedRocket.description?.trim() ||
                'No description available.'
            }}
          </p>

          <v-divider class="mb-8" />

          <h3 class="mb-4">
            Specifications
          </h3>

          <v-row>
            <!-- Launch Cost -->
            <v-col
              cols="12"
              sm="6"
            >
              <v-card
                rounded="lg"
                variant="outlined"
                class="pa-5 h-100"
              >
                <v-icon
                  color="primary"
                  class="mb-3"
                >
                  mdi-cash
                </v-icon>

                <p class="text-medium-emphasis mb-2">
                  Cost per launch
                </p>

                <h3>{{ launchCost }}</h3>
              </v-card>
            </v-col>

            <!-- Country -->
            <v-col
              cols="12"
              sm="6"
            >
              <v-card
                rounded="lg"
                variant="outlined"
                class="pa-5 h-100"
              >
                <v-icon
                  color="primary"
                  class="mb-3"
                >
                  mdi-earth
                </v-icon>

                <p class="text-medium-emphasis mb-2">
                  Country
                </p>

                <h3>
                  {{
                    selectedRocket.manufacturer?.country_code ||
                      'Not available'
                  }}
                </h3>
              </v-card>
            </v-col>

            <!-- First Flight -->
            <v-col
              cols="12"
              sm="6"
            >
              <v-card
                rounded="lg"
                variant="outlined"
                class="pa-5 h-100"
              >
                <v-icon
                  color="primary"
                  class="mb-3"
                >
                  mdi-calendar
                </v-icon>

                <p class="text-medium-emphasis mb-2">
                  First flight
                </p>

                <h3>
                  {{
                    selectedRocket.maiden_flight ||
                      'Not available'
                  }}
                </h3>
              </v-card>
            </v-col>

            <!-- Rocket ID -->
            <v-col
              cols="12"
              sm="6"
            >
              <v-card
                rounded="lg"
                variant="outlined"
                class="pa-5 h-100"
              >
                <v-icon
                  color="primary"
                  class="mb-3"
                >
                  mdi-identifier
                </v-icon>

                <p class="text-medium-emphasis mb-2">
                  Rocket ID
                </p>

                <h3 class="rocket-id">
                  {{ selectedRocket.id }}
                </h3>
              </v-card>
            </v-col>
          </v-row>
        </v-col>
      </v-row>

      <v-alert
        v-else
        type="info"
        variant="tonal"
      >
        Rocket information is not available.
      </v-alert>
    </v-container>
  </div>
</template>

<style scoped>
.detail-page {
  min-height: 100vh;
}

.brand-title {
  color: white;
  font-weight: 700;
  letter-spacing: 2px;
  font-size: 16px;
}

.eyebrow {
  color: #38bdf8;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 3px;
}

.rocket-name {
  font-size: clamp(32px, 5vw, 52px);
  font-weight: 800;
  line-height: 1.2;
}

.description {
  line-height: 1.8;
  font-size: 16px;
}

.rocket-id {
  overflow-wrap: anywhere;
}

.image-placeholder {
  min-height: 350px;
  height: 100%;
  background: #1e293b;
  color: #94a3b8;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
}
</style>