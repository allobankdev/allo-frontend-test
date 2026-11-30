<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useRockets } from '@/composables/useRockets'
import type { Rocket } from '@/types/rocket'

const route = useRoute()
const router = useRouter()
const { getRocketById } = useRockets()

const rocket = ref<Rocket | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)
const imageError = ref(false)

async function fetchDetail() {
  const id = (route.params as { id?: string }).id
  if (!id) return

  loading.value = true
  error.value = null
  imageError.value = false

  try {
    rocket.value = await getRocketById(id)
  } catch (err) {
    error.value =
      err instanceof Error ? err.message : 'Failed to load rocket details.'
  } finally {
    loading.value = false
  }
}

watch(
  () => (route.params as { id?: string }).id,
  () => {
    fetchDetail()
  },
  { immediate: true }
)

const formattedCost = computed(() => {
  const cost = rocket.value?.launch_cost
  if (cost === null || cost === undefined || String(cost).trim() === '') {
    return 'Unknown'
  }
  const numericCost = Number(cost)
  if (Number.isNaN(numericCost)) {
    return String(cost)
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(numericCost)
})

const formattedFirstFlight = computed(() => {
  const dateStr = rocket.value?.maiden_flight
  if (!dateStr) return 'Unknown'

  const parsed = new Date(dateStr)
  if (Number.isNaN(parsed.getTime())) return dateStr

  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(parsed)
})

function goBack() {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push('/')
  }
}
</script>

<template>
  <v-container
    class="py-6"
    style="max-width: 960px"
  >
    <v-btn
      variant="text"
      prepend-icon="mdi-arrow-left"
      class="mb-4"
      @click="goBack"
    >
      Back to Rockets
    </v-btn>

    <StateFeedback
      v-if="loading || error"
      :loading="loading"
      :error="error"
      @retry="fetchDetail"
    />

    <v-card
      v-else-if="rocket"
      rounded="lg"
      border
    >
      <v-row no-gutters>
        <!-- Rocket Image -->
        <v-col
          cols="12"
          md="5"
        >
          <v-img
            v-if="rocket.image_url && !imageError"
            :src="rocket.image_url"
            height="100%"
            min-height="320"
            cover
            @error="imageError = true"
          />
          <v-sheet
            v-else
            min-height="320"
            height="100%"
            color="grey-lighten-3"
            class="d-flex flex-column align-center justify-center text-medium-emphasis pa-6"
          >
            <v-icon
              icon="mdi-rocket-launch"
              size="72"
              class="mb-3"
            />
            <span class="text-body-2">No image available</span>
          </v-sheet>
        </v-col>

        <!-- Rocket Specs & Description -->
        <v-col
          cols="12"
          md="7"
        >
          <v-card-text class="pa-6">
            <div class="d-flex align-center justify-space-between ga-2 mb-2">
              <h1 class="text-h4 font-weight-bold">
                {{ rocket.full_name }}
              </h1>
              <v-chip
                v-if="rocket.isLocal"
                color="primary"
                size="small"
              >
                Custom
              </v-chip>
            </div>

            <p class="text-body-1 text-medium-emphasis mb-6">
              {{ rocket.description || 'No description available' }}
            </p>

            <v-divider class="mb-4" />

            <v-list
              density="compact"
              lines="two"
            >
              <v-list-item prepend-icon="mdi-currency-usd">
                <v-list-item-title class="text-caption text-medium-emphasis">
                  Cost per Launch
                </v-list-item-title>
                <v-list-item-subtitle class="text-body-1 font-weight-medium text-high-emphasis opacity-100">
                  {{ formattedCost }}
                </v-list-item-subtitle>
              </v-list-item>

              <v-list-item prepend-icon="mdi-earth">
                <v-list-item-title class="text-caption text-medium-emphasis">
                  Country
                </v-list-item-title>
                <v-list-item-subtitle class="text-body-1 font-weight-medium text-high-emphasis opacity-100">
                  {{ rocket.manufacturer?.country_code || 'Unknown' }}
                </v-list-item-subtitle>
              </v-list-item>

              <v-list-item prepend-icon="mdi-calendar-star">
                <v-list-item-title class="text-caption text-medium-emphasis">
                  First Flight
                </v-list-item-title>
                <v-list-item-subtitle class="text-body-1 font-weight-medium text-high-emphasis opacity-100">
                  {{ formattedFirstFlight }}
                </v-list-item-subtitle>
              </v-list-item>
            </v-list>
          </v-card-text>
        </v-col>
      </v-row>
    </v-card>
  </v-container>
</template>