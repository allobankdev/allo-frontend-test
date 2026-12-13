<template>
  <v-container class="py-8" max-width="900">
    <v-btn
      to="/"
      variant="text"
      prepend-icon="mdi-arrow-left"
      class="mb-4"
    >
      Back to Rocket List
    </v-btn>

    <div v-if="loading" class="d-flex flex-column align-center justify-center py-16">
      <v-progress-circular indeterminate color="primary" size="48" class="mb-4" />
      <p class="text-body-1 text-medium-emphasis">Loading rocket details...</p>
    </div>

    <v-alert
      v-else-if="error"
      type="error"
      variant="tonal"
      class="my-6"
    >
      <div class="d-flex flex-wrap align-center justify-space-between ga-4">
        <div>
          <div class="font-weight-bold">Failed to load rocket detail</div>
          <div class="text-body-2">{{ error }}</div>
        </div>
        <v-btn
          color="error"
          variant="flat"
          prepend-icon="mdi-refresh"
          @click="fetchDetail"
        >
          Retry
        </v-btn>
      </div>
    </v-alert>

    <v-card v-else-if="rocket" elevation="2">
      <v-img
        v-if="rocket.image_url && !imageFailed"
        :src="rocket.image_url"
        :alt="rocket.full_name"
        height="360"
        cover
        @error="imageFailed = true"
      />
      <div
        v-else
        class="d-flex flex-column align-center justify-center bg-grey-lighten-3 text-grey-darken-1"
        style="height: 280px"
      >
        <v-icon icon="mdi-rocket-launch-outline" size="64" class="mb-2" />
        <span class="text-body-2">No image available</span>
      </div>

      <v-card-title class="text-h4 font-weight-bold pt-6 px-6 text-wrap">
        {{ rocket.full_name || 'Unnamed Rocket' }}
      </v-card-title>

      <v-card-text class="px-6 pb-6">
        <p class="text-body-1 mb-6">
          {{ rocket.description || 'No description provided for this rocket.' }}
        </p>

        <v-divider class="mb-6" />

        <v-row>
          <v-col cols="12" sm="4">
            <div class="text-caption text-medium-emphasis">Cost per Launch</div>
            <div class="text-h6 font-weight-medium">
              {{ formattedLaunchCost }}
            </div>
          </v-col>

          <v-col cols="12" sm="4">
            <div class="text-caption text-medium-emphasis">Country</div>
            <div class="text-h6 font-weight-medium">
              {{ rocket.manufacturer?.country_code || 'Not available' }}
            </div>
          </v-col>

          <v-col cols="12" sm="4">
            <div class="text-caption text-medium-emphasis">First Flight</div>
            <div class="text-h6 font-weight-medium">
              {{ rocket.maiden_flight || 'Not available' }}
            </div>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useRocketStore } from '@/composables/useRocketStore'
import type { Rocket } from '@/types/rocket'

const route = useRoute()
const { getRocketById } = useRocketStore()

const rocket = ref<Rocket | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)
const imageFailed = ref(false)

const formattedLaunchCost = computed(() => {
  const cost = rocket.value?.launch_cost
  if (cost === null || cost === undefined || cost === '') {
    return 'Not available'
  }
  const numericCost = Number(cost)
  if (!Number.isNaN(numericCost)) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(numericCost)
  }
  return String(cost)
})

async function fetchDetail() {
  const params = route.params as { id?: string }
  const id = params.id
  if (!id) {
    error.value = 'Invalid rocket ID.'
    return
  }

  loading.value = true
  error.value = null
  imageFailed.value = false

  try {
    rocket.value = await getRocketById(id)
  } catch (err) {
    error.value =
      err instanceof Error ? err.message : 'Unable to fetch rocket details.'
  } finally {
    loading.value = false
  }
}

onMounted(fetchDetail)

watch(
  () => (route.params as { id?: string }).id,
  () => {
    fetchDetail()
  }
)
</script>